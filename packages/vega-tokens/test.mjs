import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import test from "node:test"

import {
  breakpoints,
  colors,
  fontFamilies,
  radius,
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
  assert.equal(`${radius}px`, item.cssVars.light.radius)
})

test("type metrics follow the catalog sizes, tracking, line height and figures", () => {
  assert.equal(fontFamilies.sans, "Onest")
  assert.equal(fontFamilies.mono, "IBM Plex Mono")
  assert.equal(textStyle("body").lineHeight, 24)
  assert.deepEqual(textStyle("numeral").fontVariant, ["tabular-nums"])
  assert.equal(textStyle("eyebrow").textTransform, "uppercase")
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
        'import {colors, textStyle} from "@jackkkonggg/vega-tokens"; console.log(JSON.stringify([colors.dark.sidebar, textStyle("body")]))',
      ],
      { cwd, encoding: "utf8" }
    )
    assert.deepEqual(JSON.parse(result), [colors.dark.card, textStyle("body")])
    assert.deepEqual(
      archive.files
        .map((file) => file.path)
        .filter((path) => !/^(README|LICENSE)/.test(path))
        .sort(),
      ["index.d.ts", "index.js", "package.json", "tokens.js"]
    )
  } finally {
    await rm(cwd, { recursive: true, force: true })
  }
})
