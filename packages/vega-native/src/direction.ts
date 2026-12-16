import { use } from "react"
import { I18nManager } from "react-native"

import { TextDirection } from "./foundations"

/** The reading direction keyboard navigation follows: the nearest `Direction`, otherwise the app's `I18nManager`. */
export function useDirection(): "ltr" | "rtl" {
  return use(TextDirection) ?? (I18nManager.isRTL ? "rtl" : "ltr")
}
