// The web preview uses Tailwind spacing units. Read the same MDX overrides
// when laying out the native preview, including the compact breakpoints.
export function previewLayout(
  {
    previewClasses,
    align,
    slug,
  }: { previewClasses: string; align: string; slug?: string },
  viewport: number
) {
  let minHeight = 288,
    paddingHorizontal = 40,
    paddingVertical = 40
  let fixedHeight = false
  for (const utility of previewClasses.split(/\s+/)) {
    const match =
      /^(?:(sm|md|lg|min-\[(\d+)px\]):)?(h|min-h|p|px|py)-(auto|\d+|\[([\d.]+)(rem|px)\])$/.exec(
        utility
      )
    if (!match) continue
    const [, bp, pixels, property, raw, amount, unit] = match
    const threshold =
      bp === "sm"
        ? 640
        : bp === "md"
          ? 768
          : bp === "lg"
            ? 1024
            : Number(pixels ?? 0)
    if (viewport < threshold) continue
    const value =
      raw === "auto"
        ? 0
        : amount
          ? Number(amount) * (unit === "rem" ? 16 : 1)
          : Number(raw) * 4
    if (property === "h") {
      minHeight = value
      fixedHeight = value > 0
    }
    if (property === "min-h") minHeight = Math.max(minHeight, value)
    if (property === "p" || property === "px") paddingHorizontal = value
    if (property === "p" || property === "py") paddingVertical = value
  }
  // Fixed-height web stages center their content even inside the padding.
  const paddingBottom = fixedHeight && align === "start" ? 0 : undefined
  if (fixedHeight && align === "center") paddingVertical = 0
  // The Form guide supplies its padding outside the MDX preview classes.
  if (slug === "form" && viewport < 640)
    paddingHorizontal = paddingVertical = 16
  // Intrinsic-width web content may extend into the stage gutters.
  if (slug === "navigation-menu") paddingHorizontal = 12
  if (slug === "slider") paddingHorizontal = 32
  if (slug === "aspect-ratio") paddingVertical = 36
  if (slug === "skeleton") paddingHorizontal = 24
  if (slug === "typography")
    paddingHorizontal = Math.min(40, Math.max(16, (viewport - 34 - 299) / 2))
  if (slug === "sidebar") return { aspectRatio: 1.6 }
  const justifyContent =
    align === "end" && viewport >= 640
      ? "flex-end"
      : align === "start" || align === "end"
        ? "flex-start"
        : "center"
  return {
    minHeight,
    paddingHorizontal,
    paddingVertical,
    paddingBottom,
    justifyContent,
  } as const
}

// Demos with a DemoFrame already own their content width.
const previewWidths: Record<string, number> = {
  accordion: 384,
  card: 384,
  checkbox: 384,
  combobox: 203,
  "context-menu": 320,
  direction: 384,
  input: 320,
  select: 192,
  textarea: 320,
}
const intrinsic = new Set([
  "alert-dialog",
  "avatar",
  "badge",
  "breadcrumb",
  "button",
  "button-group",
  "dialog",
  "drawer",
  "dropdown-menu",
  "hover-card",
  "input-otp",
  "kbd",
  "label",
  "menubar",
  "navigation-menu",
  "pagination",
  "popover",
  "radio-group",
  "sheet",
  "skeleton",
  "sonner",
  "spinner",
  "switch",
  "toast",
  "toggle",
  "toggle-group",
  "tooltip",
])

export function previewContent(slug: string, width: number) {
  return {
    width: "100%",
    ...(slug === "sidebar" && { flex: 1 }),
    maxWidth: slug === "combobox" && width < 768 ? 224 : previewWidths[slug],
    gap: 8,
    alignItems: intrinsic.has(slug) ? "center" : "stretch",
  } as const
}
