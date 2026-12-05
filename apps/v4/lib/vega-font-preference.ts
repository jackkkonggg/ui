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
