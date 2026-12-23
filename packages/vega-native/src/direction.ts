import { I18nManager } from "react-native"

/** The reading direction keyboard navigation follows. */
export const readingDirection = () => (I18nManager.isRTL ? "rtl" : "ltr")
