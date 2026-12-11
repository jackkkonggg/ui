import pages from "./component-pages.json"

// The web preview uses Tailwind spacing units. Read the same MDX overrides
// when laying out the native preview, including the compact breakpoints.
export function previewLayout(slug: string, viewport: number, pageOverride?: { previewClasses: string; align: string }) {
  const page = pageOverride ?? pages.find((entry) => entry.slug === slug)
  let minHeight = 288, paddingHorizontal = 40, paddingVertical = 40
  for (const utility of (page?.previewClasses ?? "").split(/\s+/)) {
    const match = /^(?:(sm|md|lg|min-\[(\d+)px\]):)?(h|min-h|p|px|py)-(auto|\d+|\[([\d.]+)(rem|px)\])$/.exec(utility)
    if (!match) continue
    const [, bp, pixels, property, raw, amount, unit] = match
    const threshold = bp === "sm" ? 640 : bp === "md" ? 768 : bp === "lg" ? 1024 : Number(pixels ?? 0)
    if (viewport < threshold) continue
    const value = raw === "auto" ? 0 : amount ? Number(amount) * (unit === "rem" ? 16 : 1) : Number(raw) * 4
    if (property === "h") minHeight = value
    if (property === "min-h") minHeight = Math.max(minHeight, value)
    if (property === "p" || property === "px") paddingHorizontal = value
    if (property === "p" || property === "py") paddingVertical = value
  }
  if (viewport < 560) paddingHorizontal = Math.min(paddingHorizontal, 16)
  const justifyContent = page?.align === "end" && viewport >= 640
    ? "flex-end"
    : page?.align === "start" || page?.align === "end"
      ? "flex-start"
      : "center"
  return { minHeight, paddingHorizontal, paddingVertical, justifyContent } as const
}
