import type { ReactNode } from "react"

/**
 * The Badge contract shared by every host: web (`apps/v4/registry/bases/ui-sdk/ui`) and React Native
 * (`packages/vega-native`). Hosts accept at least these props with these meanings and may add platform props
 * (`className` on web, `testID` or `style` on native), but never rename or reinterpret these.
 */
export type BadgeVariant =
  | "default"
  | "secondary"
  | "destructive"
  | "outline"
  | "ghost"
  | "link"

export type BadgeProps = {
  variant?: BadgeVariant
  /** Text, or text with icons. Native hosts draw string children in the badge's text colour. */
  children: ReactNode
}
