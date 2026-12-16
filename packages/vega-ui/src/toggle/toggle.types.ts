import type { ReactNode } from "react"

/**
 * The Toggle contract shared by every host: web (`apps/v4/registry/bases/ui-sdk/ui`) and React Native
 * (`packages/vega-native`). Hosts accept at least these props with these meanings and may add platform props
 * (`className` on web, `testID` or `style` on native), but never rename or reinterpret these.
 */
export type ToggleVariant = "default" | "outline"
export type ToggleSize = "default" | "sm" | "lg"

export type ToggleProps = {
  pressed?: boolean
  defaultPressed?: boolean
  onPressedChange?: (pressed: boolean) => void
  disabled?: boolean
  variant?: ToggleVariant
  size?: ToggleSize
  "aria-label"?: string
  children?: ReactNode
}
