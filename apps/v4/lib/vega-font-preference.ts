import { createLocalStorage, createPreference } from "@ui-sdk/core"

import { type FontName } from "@/lib/font-definitions"

export const fontNames = [
  "dm-sans",
  "onest",
  "lato",
  "inter",
  "manrope",
  "source-sans-3",
] as const satisfies readonly FontName[]

export const fontPreference = createPreference({
  values: fontNames,
  defaultValue: "dm-sans",
  attribute: "data-vega-font",
  global: true,
  storage: createLocalStorage("vega.docs.font"),
})

export const letterforms = {
  original: { label: "Original Onest", family: '"Onest Variable"' },
  diagonal: {
    label: "Diagonal y only",
    family: '"Onest Diagonal Y", "Onest Variable"',
  },
  ss01: {
    label: "Stylistic set 1 · ss01",
    family: '"Onest Set 1", "Onest Variable"',
  },
  ss02: { label: "Stylistic set 2 · ss02", family: '"Onest Set 2"' },
  salt: {
    label: "Stylistic alternates · salt",
    family: '"Onest Alternates", "Onest Variable"',
  },
} as const

export type Letterform = keyof typeof letterforms
export const letterPreference = createPreference({
  values: Object.keys(letterforms) as Letterform[],
  defaultValue: "original",
  attribute: "data-onest-letters",
  global: true,
  storage: createLocalStorage("vega.docs.onest.letters"),
})
