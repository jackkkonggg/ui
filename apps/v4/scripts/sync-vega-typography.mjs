import { readFile, writeFile } from "node:fs/promises"
import { join } from "node:path"

const checkout = process.argv[2]
if (!checkout) {
  throw new Error("Usage: node scripts/sync-vega-typography.mjs <vega-checkout>")
}

const source = join(checkout, "packages/design-system/tokens/foundations.json")
const sourceFonts = join(checkout, "apps/web/app/fonts")
const [foundations, font, license] = await Promise.all([
  readFile(source, "utf8"),
  readFile(join(sourceFonts, "Onest.woff2")),
  readFile(join(sourceFonts, "Onest-OFL.txt")),
])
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
  writeFile(new URL("../public/fonts/Onest.woff2", import.meta.url), font),
  writeFile(new URL("../public/fonts/Onest-OFL.txt", import.meta.url), license),
])
