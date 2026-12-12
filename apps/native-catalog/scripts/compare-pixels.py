"""Compare the two dark catalog previews at device resolution, preserving layout."""

import argparse
import json
from base64 import b64encode
from html import escape
from io import BytesIO
from pathlib import Path

from PIL import Image, ImageChops, ImageCms, ImageOps

BACKGROUND = (11, 11, 13)
PAGES = Path(__file__).resolve().parents[1] / "src/component-pages.json"


def intensity(image):
    red, green, blue = image.split()
    return ImageChops.lighter(red, ImageChops.lighter(green, blue))


def centered(image, size):
    canvas = Image.new("RGB", size, BACKGROUND)
    canvas.paste(image, ((size[0] - image.width) // 2, (size[1] - image.height) // 2))
    return canvas


def compare(web, native, threshold):
    size = (max(web.width, native.width), max(web.height, native.height))
    left, right = centered(web, size), centered(native, size)
    delta = intensity(ImageChops.difference(left, right))
    mask = delta.point(lambda v: 255 if v > threshold else 0)
    visible = ImageChops.lighter(intensity(left), intensity(right)).point(
        lambda v: 255 if v > max(BACKGROUND) + threshold else 0
    )
    active = ImageChops.lighter(visible, mask).histogram()[255]
    changed = mask.histogram()[255]
    heat = ImageOps.colorize(
        delta,
        BACKGROUND,
        "#ff855e",
        blackpoint=threshold,
        whitepoint=max(threshold + 1, 90),
    )
    return heat, {
        "exact_changes": size[0] * size[1] - delta.histogram()[0],
        "changed": changed,
        "total": size[0] * size[1],
        "active": active,
        "percent": round(100 * changed / (size[0] * size[1]), 3),
        "foreground": round(100 * changed / max(active, 1), 2),
    }


def read_srgb(path):
    with Image.open(path) as image:
        profile = image.info.get("icc_profile")
        rgb = image.convert("RGB")
        if not profile:
            return rgb
        return ImageCms.profileToProfile(
            rgb, ImageCms.ImageCmsProfile(BytesIO(profile)), ImageCms.createProfile("sRGB")
        )


def measure(root, platform, slug, scale, threshold):
    files = [root / folder / f"{slug}.png" for folder in (f"web-{platform}", platform)]
    missing = [f.parent.name for f in files if not f.is_file()]
    if missing:
        return {"error": "Missing " + ", ".join(missing)}
    web, native = [read_srgb(f) for f in files]
    for name, image in [("web", web), ("native", native)]:
        if all(lo == hi for lo, hi in image.getextrema()):
            return {"error": f"Blank {name} preview"}
    heat, stats = compare(web, native, threshold)
    directory = root / "diff" / platform
    directory.mkdir(parents=True, exist_ok=True)
    heat.save(directory / f"{slug}.png")
    return {**stats, "web": web.size, "native": native.size, "scale": scale}


def render(root, row):
    slug, platform = row["slug"], row["platform"]
    title = f"{escape(slug)} · {platform}"
    if "error" in row:
        return f"<article><h2>{title}</h2>{escape(row['error'])}</article>"

    def dims(key):
        return " × ".join(f"{n / row['scale']:.1f}" for n in row[key])

    width = max(row["web"][0], row["native"][0])
    paths = [f"web-{platform}", platform, f"diff/{platform}"]
    labels = [
        "Web " + dims("web"),
        "React Native " + dims("native"),
        "Pixel difference",
    ]
    images = []
    for index, (folder, label, image_width) in enumerate(
        zip(paths, labels, [row["web"][0], row["native"][0], width])
    ):
        png = (root / folder / f"{slug}.png").read_bytes()
        source = "data:image/png;base64," + b64encode(png).decode("ascii")
        target = f"{platform}-{slug}-{index}"
        images.append(f'''<figure id="{target}"><figcaption>{label}</figcaption>
<div><a href="#{target}"><img loading="lazy" style="width:{100 * image_width / width}%" src="{source}" alt="{label}"></a>
<a class="close" href="#{platform}-{slug}">Close</a></div></figure>''')
    return f"""<article id="{platform}-{slug}"><h2>{title}</h2><p>{row["changed"]:,} changed pixels · {row["percent"]}% of canvas · {row["foreground"]}% of active area</p><section>{"".join(images)}</section></article>"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    parser.add_argument(
        "--threshold", type=int, default=16, choices=range(255), metavar="0..254"
    )
    parser.add_argument(
        "--allow-width-mismatch",
        action="store_true",
        help="Allow different preview widths when auditing page margins",
    )
    args = parser.parse_args()
    root = args.directory
    rows = []
    for platform in ["macos", "ios"]:
        manifest = json.loads((root / f"web-{platform}/manifest.json").read_text())
        for page in json.loads(PAGES.read_text()):
            slug = page["slug"]
            stats = measure(root, platform, slug, manifest["scale"], args.threshold)
            rows.append(dict(platform=platform, slug=slug, **stats))
    rows.sort(key=lambda row: row.get("percent", -1), reverse=True)
    missing = sum("error" in row for row in rows)
    mismatches = [
        row for row in rows if "error" not in row and row["web"][0] != row["native"][0]
    ]
    (root / "results.json").write_text(
        json.dumps({"threshold": args.threshold, "rows": rows}, indent=2)
    )
    report = f"""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Vega · Native preview comparison</title><style>
body{{background:#101012;color:#eee;font:14px system-ui;margin:3vw}}h1,h2{{font-weight:560}}h2{{font-size:18px;margin:0}}article{{padding:24px 0;border-top:1px solid #333}}p,figcaption{{color:#bbb;line-height:1.6}}section{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}}figure{{margin:0;display:flex;flex-direction:column}}figure div{{display:flex;align-items:center;background:#0b0b0d;flex:1}}figure,figure div,a{{min-width:0}}a{{width:100%}}img{{display:block;margin:auto}}figcaption{{margin-bottom:6px}}@media(max-width:720px){{section{{grid-template-columns:minmax(0,1fr)}}}}
.close{{display:none}}figure:target div{{position:fixed;inset:0;z-index:1;overflow:auto;display:block}}
figure:target img{{width:auto!important}}figure:target .close{{display:block;position:fixed;top:12px;right:12px;width:auto;padding:10px 16px;background:#333;color:white;border-radius:6px}}
</style><h1>Vega · Native preview comparison</h1><p>{len(rows) - missing} of {len(rows)} pairs captured · {len(mismatches)} width mismatches · {missing} unavailable · Dark theme, initial state</p>
<p>Orange marks a difference over {args.threshold}/255 in any RGB channel. Images are centered at device resolution with background padding. Sizes are in logical pixels. Active area counts pixels above background by the threshold or flagged as changed. Open an image for full resolution.</p>
<p>Sorted by changed canvas area. Check content, font rendering, animations and sizing before treating differences as defects.</p>"""
    (root / "index.html").write_text(
        report + "".join(render(root, row) for row in rows) + "</html>"
    )
    print(f"{len(rows) - missing}/{len(rows)} pairs compared in {root}/index.html")
    if mismatches and not args.allow_width_mismatch:
        for row in mismatches:
            print(
                f"{row['platform']} {row['slug']}: web {row['web'][0]}px, native {row['native'][0]}px"
            )
        raise SystemExit("Preview widths differ. Check the viewport and display scale.")
    if missing:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
