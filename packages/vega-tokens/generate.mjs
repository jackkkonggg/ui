import { convert, utils } from "@asamuzakjp/css-color"
import { readFile, writeFile } from "node:fs/promises"
import { stripTypeScriptTypes } from "node:module"
import postcss from "postcss"

import { controls } from "./controls.js"

const app = new URL("../../apps/v4/", import.meta.url)
const read = (path) => readFile(new URL(path, app), "utf8")
const pathsSource = new URL("registry/bases/ui-sdk/lib/morph-paths.ts", app)
const { morphPaths } = await import(pathsSource)
const paths = stripTypeScriptTypes(await readFile(pathsSource, "utf8"), {
  mode: "transform",
})
const [themeCss, motionCss, fontCss, metrics] = await Promise.all([
  read("registry/styles/vega-theme.css"),
  read("registry/styles/vega-motion-controls.css"),
  read("app/vega-fonts.css"),
  read("lib/vega-typography.json").then(JSON.parse),
])

function customProperties(css, selector) {
  const values = {}
  postcss.parse(css).walkRules(selector, (rule) => {
    // Media queries are runtime preferences, never the native defaults.
    if (rule.parent.type !== "root") return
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
const presetCss = await read("registry/styles/vega-base.css")
const radiusRules = postcss.parse(themeCss)
function scale(preset) {
  const vars = customProperties(presetCss, `[data-vega-radius="${preset}"]`)
  const sizes = {}
  radiusRules.walkAtRules("theme", (rule) => {
    rule.walkDecls(/^--radius-/, ({ prop, value }) => {
      const resolved = utils.cssVar(value, { customProperty: vars })
      sizes[prop.slice("--radius-".length)] = dimension(
        utils.cssCalc(resolved),
        ["px"]
      )
    })
  })
  return sizes
}
const radii = scale("rounded")
const sharpRadii = scale("sharp")
const subtleRadii = scale("subtle")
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
function curve(name, fn) {
  const value = motion[`--vega-motion-${name}`]
  const match = /^(cubic-bezier|linear)\(([^)]+)\)$/.exec(value)
  if (!match || match[1] !== fn) throw new Error(`Expected ${fn} for ${name}`)
  const points = match[2]
    .split(",")
    .map((part) => (part.trim() ? Number(part) : NaN))
  if (
    !points.every(Number.isFinite) ||
    (fn === "cubic-bezier"
      ? points.length !== 4
      : points[0] !== 0 || points.at(-1) !== 1)
  ) {
    throw new Error(`Unsupported Vega motion curve: ${value}`)
  }
  return points
}

const values = {
  controlHeights: { xs: 24, sm: 32, default: 40, lg: 48 },
  controlPadding: { xs: 8, sm: 12, default: 16, lg: 24 },
  spacing: { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 },
  motionCurve: {
    ease: curve("ease", "cubic-bezier"),
    spring: curve("spring", "linear"),
  },
  motionDuration: Object.fromEntries(
    ["press", "snap", "release", "ui", "gentle", "ambient"].map((name) => [
      name,
      dimension(motion[`--vega-motion-${name}`], ["ms"]),
    ])
  ),
  pressScale: { hover: 1.02, press: 0.98 },
  colors: { light: colorValues(light), dark: colorValues(dark) },
  radius: radii.md,
  sharpRadii,
  subtleRadii,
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

// The shape of the authored control values, without their numbers.
function shape(value) {
  if (Array.isArray(value)) return `readonly [${value.map(shape).join(", ")}]`
  if (typeof value !== "object") return typeof value
  const entries = Object.entries(value).map(
    ([key, item]) => `readonly ${JSON.stringify(key)}: ${shape(item)}`
  )
  return `{ ${entries.join("; ")} }`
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
export type MorphIconName = ${names(morphPaths)}
export const morphPaths: Readonly<Record<MorphIconName, (progress: number) => string>>
export function morphPaint(name: MorphIconName, color: string): { fill: string; stroke: string; strokeWidth: number }
export function morphProgress(from: number, target: number, elapsed: number, snap: number): number
export const controlHeights: Readonly<Record<${names(values.controlHeights)}, number>>
export const controlPadding: typeof controlHeights
export const spacing: Readonly<Record<${names(values.spacing)}, number>>
export const motionCurve: Readonly<{ ease: readonly [number, number, number, number]; spring: readonly number[] }>
export const motionDuration: Readonly<Record<${names(values.motionDuration)}, number>>
export const pressScale: Readonly<Record<${names(values.pressScale)}, number>>
export const colors: Readonly<Record<ColorMode, Readonly<Record<ColorRole, string>>>>
export const sharpRadii: typeof radii
export const subtleRadii: typeof radii
export const radius: number
export const radii: Readonly<Record<${names(values.radii)}, number>>
export const fontFamilies: Readonly<{ sans: string; mono: string }>
export const breakpoints: Readonly<{ medium: number; large: number }>
export const typography: Readonly<Record<TypeRole, TypeMetrics>>
export interface ControlTint { readonly color: string; readonly alpha: string | number; readonly over?: string }
export const controls: {
  readonly recipes: ${shape(controls.recipes)}
  readonly settleCurve: ${shape(controls.settleCurve)}
  readonly tints: Readonly<Record<${names(controls.tints)}, ControlTint>>
}
export function textStyle(role: TypeRole, width?: number): TextStyle
`
for (const [file, output] of [
  ["tokens.js", data + "\n\n" + paths],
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
