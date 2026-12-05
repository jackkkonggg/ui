import { FONT_DEFINITIONS } from "@/lib/font-definitions"

type CreateFont = {
  family: string
  import: string
  previewVariable: string
  style: {
    fontFamily: string
  }
  variable: string
}

export const FONTS = FONT_DEFINITIONS.map(
  (definition) =>
    ({
      name: definition.title,
      value: definition.name,
      font: {
        family: definition.family,
        import: definition.import,
        previewVariable: definition.previewVariable,
        style: {
          fontFamily: `var(${definition.previewVariable}), ${definition.family}`,
        },
        variable: definition.registryVariable,
      } satisfies CreateFont,
      type: definition.type,
    }) as const
)

export type Font = (typeof FONTS)[number]

export const FONT_HEADING_OPTIONS = [
  {
    name: "Inherit",
    value: "inherit",
    font: null,
    type: "default",
  },
  ...FONTS,
] as const

export type FontHeadingOption = (typeof FONT_HEADING_OPTIONS)[number]
