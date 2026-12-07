import { copyFile, readFile, writeFile } from "node:fs/promises"
import { join } from "node:path"

const checkout = process.argv[2]
if (!checkout) {
  throw new Error(
    "Usage: node scripts/sync-vega-typography.mjs <vega-checkout>"
  )
}

const source = join(checkout, "packages/design-system/tokens/foundations.json")
const sourceFonts = join(checkout, "apps/web/app/fonts")
const fontFiles = [
  "Onest.woff2",
  "Onest-OFL.txt",
  "IBMPlexMono-400.woff2",
  "IBMPlexMono-500.woff2",
  "IBMPlexMono-600.woff2",
  "IBMPlexMono-700.woff2",
  "IBMPlexMono-OFL.txt",
]
const foundations = await readFile(source, "utf8")
const { typography, dimension } = JSON.parse(foundations)

function cssLength({ value, unit }) {
  return `${value}${unit}`
}

function pixels({ value, unit }) {
  if (unit === "rem") return value * 16
  if (unit === "px") return value
  throw new Error(`Unsupported typography unit: ${unit}`)
}

const roles = Object.entries(typography).map(([name, token]) => {
  const { fontFamily, fontWeight, fontSize, letterSpacing, lineHeight } =
    token.$value
  const { textCase, figures, responsive } = token.$extensions.vega
  const trackingEm = pixels(letterSpacing) / pixels(fontSize)
  return {
    name,
    family: fontFamily,
    weight: fontWeight,
    size: cssLength(fontSize),
    tracking: `${Number(trackingEm.toFixed(12))}em`,
    lineHeight,
    textCase,
    figures,
    mediumSize: responsive.sm ? cssLength(responsive.sm) : null,
    largeSize: responsive.lg ? cssLength(responsive.lg) : null,
  }
})
const breakpoints = {
  medium: cssLength(dimension["breakpoint-sm"].$value),
  large: cssLength(dimension["breakpoint-lg"].$value),
}

await Promise.all([
  writeFile(
    new URL("../lib/vega-typography.json", import.meta.url),
    JSON.stringify({ roles, breakpoints }, null, 2) + "\n"
  ),
  ...fontFiles.map((name) =>
    copyFile(
      join(sourceFonts, name),
      new URL(`../public/fonts/${name}`, import.meta.url)
    )
  ),
])
