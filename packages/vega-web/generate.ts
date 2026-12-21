import { build as bundle } from "esbuild"
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { resolve } from "node:path"
import { fileURLToPath } from "node:url"
import postcss from "postcss"

import manifest from "./package.json" with { type: "json" }
import {
  defaultRadiusPreset,
  radiusPresets,
  type RadiusPreset,
} from "./radius.ts"

const catalog = resolve(import.meta.dirname, "../../apps/v4")
const build = resolve(import.meta.dirname, "build")
const src = resolve(build, "src")
const dist = resolve(build, "dist")
rmSync(build, { recursive: true, force: true })
mkdirSync(src, { recursive: true })
mkdirSync(dist, { recursive: true })
copyFileSync(
  resolve(import.meta.dirname, "layout-classes.ts"),
  resolve(src, "layout-classes.ts")
)

copyFileSync(
  fileURLToPath(import.meta.resolve("@ui-sdk/core/layer.css")),
  resolve(dist, "layer.css")
)
copyFileSync(
  resolve(import.meta.dirname, "rail.css"),
  resolve(dist, "rail.css")
)

// Ship the shared carousel model as compiled JS so web consumers need no TS loader.
const carousel = resolve(import.meta.dirname, "../vega-ui/src/carousel")
for (const file of ["carousel.types.ts", "carousel-model.ts"]) {
  copyFileSync(resolve(carousel, file), resolve(src, file))
}
copyFileSync(
  resolve(import.meta.dirname, "src/carousel-keyboard.ts"),
  resolve(src, "carousel-keyboard.ts")
)

function registrySource(name: string, kind: "ui" | "lib") {
  const entry = resolve(catalog, "public/r/vega", name + ".json")
  const { files } = JSON.parse(readFileSync(entry, "utf8"))
  const expected = kind === "ui" ? `ui/${name}.tsx` : `lib/${name}.ts`
  if (files.length !== 1 || files[0].path !== expected) {
    throw new Error(`Expected only ${expected} in ${entry}`)
  }
  return String(files[0].content)
    .replace('from "cn"', 'from "./layout-classes.js"')
    .replaceAll(/"@\/lib\/([^"]+)"/g, '"./$1.js"')
}

for (const name of ["morph-paths", "overlay-classes"]) {
  writeFileSync(resolve(src, name + ".ts"), registrySource(name, "lib"))
}

// Package the same resolved recipes the CLI installs. A component can import
// another registry item only when the package also ships that item.
for (const [key, target] of Object.entries(manifest.exports)) {
  if (!target.endsWith(".js") || key === "./button-layout") continue
  const name = key.slice(2)
  if (name === "radius" || name === "audit") {
    copyFileSync(
      resolve(import.meta.dirname, name + ".ts"),
      resolve(src, name + ".ts")
    )
    continue
  }
  const composition = resolve(import.meta.dirname, "src", name + ".tsx")
  if (existsSync(composition)) {
    copyFileSync(composition, resolve(src, name + ".tsx"))
    continue
  }
  const content = registrySource(name, "ui")
    .replace(
      /import \{ ([A-Za-z, ]+) \} from "@phosphor-icons\/react\/ssr"/,
      (_, names: string) =>
        names
          .split(", ")
          .map(
            (name) =>
              `import { ${name} } from "@phosphor-icons/react/dist/ssr/${name.replace(/Icon$/, "")}"`
          )
          .join("\n")
    )
    .replaceAll(/"@\/components\/ui\/([^"]+)"/g, (_, dependency: string) => {
      if (!Object.hasOwn(manifest.exports, "./" + dependency)) {
        throw new Error(`Missing registry dependency ${dependency} for ${name}`)
      }
      return `"./${dependency}.js"`
    })
  writeFileSync(resolve(src, name + ".tsx"), content)
}

// Motion buttons, links and placeholders use the same recipes without loading
// the SDK's event handlers. Keep the public types tied to the original modules.
const layout = `export { buttonVariants, buttonContent } from "./button.js"
export { SplitButton } from "./button-group.js"
`
writeFileSync(resolve(dist, "button-layout.d.ts"), layout)
await bundle({
  stdin: { contents: layout, resolveDir: src },
  outfile: resolve(dist, "button-layout.js"),
  bundle: true,
  format: "esm",
  jsx: "automatic",
  external: [
    "./animated-size.js",
    "react",
    "class-variance-authority",
    "tailwind-merge",
  ],
})

const { light, dark, radii } = JSON.parse(
  readFileSync(resolve(catalog, "registry/vega-theme.json"), "utf8")
) as Record<"light" | "dark" | "radii", Record<string, string>>

function block(selector: string, properties: Record<string, string>) {
  const lines = Object.entries(properties).map(
    ([key, value]) => `  --${key}: ${value};`
  )
  return [selector + " {", ...lines, "}"].join("\n")
}

const palette = Object.keys(dark).map((key) => [
  `color-${key}`,
  `var(--${key})`,
])
const corners = [...Object.keys(radii), "radius-artwork"].map((key) => [
  key,
  `var(--vega-${key})`,
])

const {
  radii: rounded,
  sharpRadii: sharp,
  subtleRadii: subtle,
} = await import("../vega-tokens/index.js")
const scales: Record<RadiusPreset, Record<string, number>> = {
  sharp,
  subtle,
  rounded,
}

function radiusBlock(preset: RadiusPreset) {
  const selector = `[data-vega-radius="${preset}"]`
  const sizes: Record<string, string> = {}
  for (const key of Object.keys(radii)) {
    const name = key.slice("radius-".length)
    sizes[`vega-${key}`] = `${scales[preset][name]}px`
  }
  sizes["vega-radius-artwork"] =
    preset === "rounded" ? "var(--vega-radius-lg)" : "0px"
  return block(
    preset === defaultRadiusPreset
      ? `[data-vega-theme],\n${selector}`
      : selector,
    sizes
  )
}

// Tabs need their measured indicator and server-rendered fallback even when a
// host supplies its own motion timings and omits the optional motion sheet.
const controls = postcss.parse(
  readFileSync(
    resolve(catalog, "registry/styles/vega-motion-controls.css"),
    "utf8"
  )
)
const indicator = controls.nodes
  .filter(
    (node) =>
      node.type === "rule" &&
      (node.selector.includes("vega-tab-") ||
        node.selector.includes('[data-variant="line"]') ||
        node.selector.includes('[data-slot="tabs-list"]') ||
        (node.selector === ":where(.dark)" &&
          node.toString().includes("--vega-tab-fill")))
  )
  .map((node) => node.toString())
  .join("\n")

writeFileSync(
  resolve(dist, "theme.css"),
  [
    '@source "./*.js";',
    '@custom-variant data-horizontal (&[data-orientation="horizontal"]);',
    '@custom-variant data-vertical (&[data-orientation="vertical"]);',
    block("@theme inline", Object.fromEntries([...palette, ...corners])),
    block('[data-vega-theme="light"]', light),
    block('[data-vega-theme="dark"]', dark),
    // Raw CSS such as the tab indicator must also resolve the nearest scale.
    block("[data-vega-theme],\n[data-vega-radius]", {
      radius: "var(--vega-radius-md)",
      ...Object.fromEntries(corners),
    }),
    radiusBlock(defaultRadiusPreset),
    ...radiusPresets
      .filter((preset) => preset !== defaultRadiusPreset)
      .map(radiusBlock),
    indicator,
    "",
  ].join("\n\n")
)

copyFileSync(
  resolve(catalog, "registry/styles/vega-typography.css"),
  resolve(dist, "typography.css")
)
writeFileSync(
  resolve(dist, "motion.css"),
  ["controls", "overlays", "feedback"]
    .map((family) =>
      readFileSync(
        resolve(catalog, `registry/styles/vega-motion-${family}.css`),
        "utf8"
      )
    )
    .join("\n")
)
