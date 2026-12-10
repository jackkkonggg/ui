import { readFile, writeFile } from "node:fs/promises"
import { convert, utils } from "@asamuzakjp/css-color"
import postcss from "postcss"

const app = new URL("../../apps/v4/", import.meta.url)
const read = (path) => readFile(new URL(path, app), "utf8")
const [themeCss, motionCss, fontCss, metrics] = await Promise.all([
  read("registry/styles/vega-theme.css"),
  read("registry/styles/vega-motion-controls.css"),
  read("app/vega-fonts.css"),
  read("lib/vega-typography.json").then(JSON.parse),
])

function customProperties(css, selector) {
  const values = {}
  postcss.parse(css).walkRules(selector, (rule) => {
    rule.walkDecls(/^--/, ({ prop, value }) => {
      values[prop] = value
    })
  })
  return values
}

function colorValues(properties) {
  const colors = {}
  for (const [name, value] of Object.entries(properties)) {
    if (name === "--radius") continue
    const hex = convert.colorToHex(value, {
      alpha: true,
      customProperty: properties,
    })
    if (!hex || !/^#(?:[0-9a-f]{6}|[0-9a-f]{8})$/i.test(hex)) {
      throw new Error(`Cannot convert ${name} = ${value} to sRGB`)
    }
    colors[name.slice(2)] = hex
  }
  return colors
}

function dimension(value, unit) {
  const match = /^(-?(?:\d+\.)?\d+)(px|rem|em|ms)$/.exec(value)
  if (!match || !unit.includes(match[2])) {
    throw new Error(`Unexpected dimension: ${value}`)
  }
  return Number(match[1]) * (match[2] === "rem" ? 16 : 1)
}

const light = customProperties(themeCss, ":root")
const dark = { ...light, ...customProperties(themeCss, ".dark") }
if (light["--radius"] !== dark["--radius"]) {
  throw new Error("The public radius token must be shared by both color modes")
}
const radiusRules = postcss.parse(themeCss)
const radii = {}
radiusRules.walkAtRules("theme", (rule) => {
  rule.walkDecls(/^--radius-/, ({ prop, value }) => {
    const resolved = utils.cssVar(value, { customProperty: light })
    radii[prop.slice("--radius-".length)] = dimension(utils.cssCalc(resolved), [
      "px",
    ])
  })
})
const faces = customProperties(fontCss, ":root")
const mono = JSON.parse(faces["--font-ibm-plex-mono"])
const sans = metrics.roles.find((role) => role.name === "body").family
const roles = Object.fromEntries(
  metrics.roles.map((role) => [
    role.name,
    {
      fontFamily: role.family,
      fontWeight: role.weight,
      fontSize: dimension(role.size, ["rem", "px"]),
      fontSizeMedium: role.mediumSize
        ? dimension(role.mediumSize, ["rem", "px"])
        : null,
      fontSizeLarge: role.largeSize
        ? dimension(role.largeSize, ["rem", "px"])
        : null,
      lineHeightRatio: role.lineHeight,
      trackingEm: dimension(role.tracking, ["em"]),
      textTransform: role.textCase,
      figures: role.figures,
    },
  ])
)
const motion = customProperties(motionCss, ":root")
const values = {
  motionDuration: Object.fromEntries(
    ["press", "snap", "release", "ui"].map((name) => [
      name,
      dimension(motion[`--vega-motion-${name}`], ["ms"]),
    ])
  ),
  colors: { light: colorValues(light), dark: colorValues(dark) },
  radius: dimension(light["--radius"], ["px"]),
  radii,
  fontFamilies: { sans, mono },
  breakpoints: Object.fromEntries(
    Object.entries(metrics.breakpoints).map(([name, value]) => [
      name,
      dimension(value, ["px", "rem"]),
    ])
  ),
  typography: roles,
}

const data = Object.entries(values)
  .map(
    ([name, value]) =>
      `export const ${name} = ${JSON.stringify(value, null, 2)}`
  )
  .join("\n\n")
const names = (values) =>
  Object.keys(values)
    .map((key) => JSON.stringify(key))
    .join(" | ")
const types = `export type ColorMode = "light" | "dark"
export type ColorRole = ${names(values.colors.light)}
export type TypeRole = ${names(values.typography)}
export type FontWeight = 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900
export type TextTransform = "none" | "uppercase" | "lowercase" | "capitalize"
export interface TypeMetrics {
  readonly fontFamily: string
  readonly fontWeight: FontWeight
  readonly fontSize: number
  readonly fontSizeMedium: number | null
  readonly fontSizeLarge: number | null
  readonly lineHeightRatio: number
  readonly trackingEm: number
  readonly textTransform: TextTransform
  readonly figures: "tabular" | "proportional"
}
export interface TextStyle {
  fontFamily: string
  fontWeight: FontWeight
  fontSize: number
  lineHeight: number
  letterSpacing: number
  textTransform: TextTransform
  fontVariant: ("tabular-nums" | "proportional-nums")[]
}
export const motionDuration: Readonly<Record<${names(values.motionDuration)}, number>>
export const colors: Readonly<Record<ColorMode, Readonly<Record<ColorRole, string>>>>
export const radius: number
export const radii: Readonly<Record<${names(values.radii)}, number>>
export const fontFamilies: Readonly<{ sans: string; mono: string }>
export const breakpoints: Readonly<{ medium: number; large: number }>
export const typography: Readonly<Record<TypeRole, TypeMetrics>>
export function textStyle(role: TypeRole, width?: number): TextStyle
`
for (const [file, output] of [
  ["tokens.js", data + "\n"],
  ["index.d.ts", types],
]) {
  const path = new URL(file, import.meta.url)
  if (process.argv.includes("--check")) {
    if ((await readFile(path, "utf8")) !== output) {
      throw new Error(
        `Regenerate ${file} with pnpm --filter @jackkkonggg/vega-tokens generate`
      )
    }
  } else {
    await writeFile(path, output)
  }
}
