import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import test from "node:test"
import postcss from "postcss"

import {
  breakpoints,
  colors,
  controlHeights,
  controlPadding,
  spacing,
  fontFamilies,
  morphPaths,
  motionCurve,
  motionDuration,
  pressScale,
  radii,
  radius,
  sharpRadii,
  subtleRadii,
  textStyle,
  typography,
} from "./index.js"

test("theme aliases and alpha resolve in each mode", async () => {
  const item = JSON.parse(
    await readFile(
      new URL("../../apps/v4/public/r/vega/theme.json", import.meta.url)
    )
  )
  for (const mode of ["light", "dark"]) {
    const vars = { ...item.cssVars.light, ...item.cssVars[mode] }
    delete vars.radius
    assert.deepEqual(Object.keys(colors[mode]).sort(), Object.keys(vars).sort())
    for (const [key, value] of Object.entries(vars)) {
      assert.match(colors[mode][key], /^#(?:[0-9a-f]{6}|[0-9a-f]{8})$/)
      const alias = /^var\(--(.+)\)$/.exec(value)
      if (alias) assert.equal(colors[mode][key], colors[mode][alias[1]])
    }
  }
  assert.equal(colors.light.card, "#ffffff")
  assert.equal(colors.dark.border, "#ffffff17")
  assert.equal(colors.dark.input, "#ffffff24")
  assert.notEqual(colors.light.background, colors.dark.background)
  assert.equal(item.cssVars.light.radius, "0px")
})

test("installed corner sizes use the same three fixed steps as the portable tokens", async () => {
  const item = JSON.parse(
    await readFile(
      new URL("../../apps/v4/public/r/vega/theme.json", import.meta.url)
    )
  )
  assert.deepEqual([radii.sm, radii.md, radii.lg], [4, 6, 8])
  assert.equal(radii.md, radius)
  assert.deepEqual([...new Set(Object.values(radii))], [4, 6, 8])
  for (const [preset, scale] of Object.entries({
    sharp: sharpRadii,
    subtle: subtleRadii,
    rounded: radii,
  })) {
    const vars = item.css["@layer base"][`[data-vega-radius="${preset}"]`]
    assert.equal(vars["--radius"], `${scale.md}px`)
    for (const size of Object.keys(scale))
      assert.match(item.cssVars.theme[`radius-${size}`], /var\(--radius\)/)
  }
  assert.deepEqual([...new Set(Object.values(sharpRadii))], [0])
  assert.deepEqual(
    [subtleRadii.xs, subtleRadii.sm, subtleRadii.md, subtleRadii.lg],
    [1, 2, 3, 4]
  )
})

test("portable motion curves and durations match the installed component theme", async () => {
  const theme = JSON.parse(
    await readFile(
      new URL("../../apps/v4/public/r/vega/theme.json", import.meta.url)
    )
  )
  const vars = theme.css["@layer vega-motion.controls"][":root"]
  assert.equal(
    vars["--vega-motion-ease"],
    `cubic-bezier(${motionCurve.ease.join(", ")})`
  )
  assert.equal(
    vars["--vega-motion-spring"],
    `linear(${motionCurve.spring.join(", ")})`
  )
  assert.deepEqual(motionDuration, {
    press: 150,
    snap: 150,
    ui: 300,
    release: 300,
    gentle: 500,
    ambient: 800,
  })
  for (const [name, milliseconds] of Object.entries(motionDuration)) {
    assert.equal(vars[`--vega-motion-${name}`], `${milliseconds}ms`)
  }
})

test("web controls and posters use the portable hover and press scales", async () => {
  const states = { ":hover": pressScale.hover, ":active": pressScale.press }
  for (const [file, names] of [
    [
      "../../apps/v4/registry/styles/vega-motion-controls.css",
      Object.keys(states),
    ],
    ["../vega-web/rail.css", [":active"]],
  ]) {
    const css = postcss.parse(await readFile(new URL(file, import.meta.url)))
    for (const state of names) {
      const scales = new Set()
      css.walkDecls("scale", ({ parent, value }) => {
        const [subject] = parent.selector.split(":not(")
        if (subject.includes(state)) scales.add(Number(value))
      })
      assert.deepEqual([...scales], [states[state]], `${file} ${state}`)
    }
  }
})

test("icon pairs have distinct, finite start, intermediate and end paths", () => {
  for (const [name, draw] of Object.entries(morphPaths)) {
    const frames = [0, 0.25, 0.5, 0.75, 1].map(draw)
    assert.equal(new Set(frames).size, frames.length, name)
    for (const path of frames) {
      assert.match(path, /^M/)
      assert.doesNotMatch(path, /NaN|Infinity|undefined/)
    }
  }
})

test("type metrics follow the catalog sizes, tracking, line height and figures", () => {
  assert.equal(fontFamilies.sans, "Onest")
  assert.equal(fontFamilies.mono, "IBM Plex Mono")
  assert.equal(textStyle("body").lineHeight, 24)
  assert.deepEqual(textStyle("numeral").fontVariant, ["tabular-nums"])
  assert.equal(textStyle("eyebrow").textTransform, "none")
  assert.equal(textStyle("display").fontWeight, 700)
  assert.equal(textStyle("body-sm").letterSpacing, 0)
  assert.equal(textStyle("reading").textTransform, "uppercase")
  assert.equal(textStyle("metadata").fontFamily, "IBM Plex Mono")
  assert.equal(textStyle("numeral-lg").fontWeight, 600)
  assert.equal(textStyle("display", breakpoints.medium - 1).fontSize, 36)
  assert.equal(
    textStyle("display", breakpoints.medium).letterSpacing,
    48 * -0.02
  )
  assert.equal(textStyle("display", breakpoints.large).fontSize, 60)
  assert.equal(textStyle("page-title", breakpoints.large).fontSize, 36)
  for (const role of Object.keys(typography)) {
    const style = textStyle(role)
    assert.ok(style.fontSize > 0 && style.lineHeight > 0)
    assert.ok(Number.isFinite(style.letterSpacing))
  }
})

test("roles whose names resemble size suffixes do not introduce breakpoints", () => {
  for (const name of ["body", "eyebrow", "numeral"]) {
    assert.equal(typography[name].fontSizeMedium, null)
    assert.equal(typography[name].fontSizeLarge, null)
    assert.deepEqual(textStyle(name, breakpoints.large), textStyle(name))
  }
})

test("a clean consumer imports the packed package using the react-native condition", async () => {
  const cwd = await mkdtemp(join(tmpdir(), "vega-token-consumer-"))
  try {
    const report = execFileSync(
      "npm",
      [
        "pack",
        "--workspaces=false",
        "--pack-destination",
        cwd,
        "--ignore-scripts",
        "--json",
      ],
      { cwd: new URL("./", import.meta.url), encoding: "utf8", stdio: "pipe" }
    )
    const [archive] = Object.values(JSON.parse(report))
    await writeFile(
      join(cwd, "package.json"),
      '{"private":true,"type":"module"}'
    )
    execFileSync(
      "npm",
      [
        "install",
        "--offline",
        "--no-audit",
        "--no-fund",
        "--ignore-scripts",
        "./" + archive.filename,
      ],
      { cwd, stdio: "pipe" }
    )
    const result = execFileSync(
      process.execPath,
      [
        "--conditions=react-native",
        "--input-type=module",
        "-e",
        'import {colors, radii, textStyle} from "@jackkkonggg/vega-tokens"; console.log(JSON.stringify([colors.dark.sidebar, radii.lg, textStyle("body")]))',
      ],
      { cwd, encoding: "utf8" }
    )
    assert.deepEqual(JSON.parse(result), [
      colors.dark.card,
      radii.lg,
      textStyle("body"),
    ])
    assert.deepEqual(
      archive.files
        .map((file) => file.path)
        .filter((path) => !/^(README|LICENSE)/.test(path))
        .sort(),
      ["controls.js", "index.d.ts", "index.js", "package.json", "tokens.js"]
    )
  } finally {
    await rm(cwd, { recursive: true, force: true })
  }
})

test("shared control sizes and spacing keep the desktop and touch grid", () => {
  assert.deepEqual(controlHeights, { xs: 24, sm: 32, default: 40, lg: 48 })
  for (const value of [
    ...Object.values(controlPadding),
    ...Object.values(spacing),
  ]) {
    const step = value >= 16 ? 8 : value >= 4 ? 4 : 2
    assert.ok(value > 0 && value % step === 0, `Off-grid spacing: ${value}`)
  }
})
