import type { ReactNode } from "react"

/**
 * The Button contract shared by every host: web (`apps/v4/registry/bases/ui-sdk/ui`) and React Native
 * (`packages/vega-native`). Hosts accept at least these props with these meanings and may add platform props
 * (`className` on web, `testID` or `style` on native), but never rename or reinterpret these.
 */
export type ButtonVariant =
  | "default"
  | "outline"
  | "secondary"
  | "ghost"
  | "destructive"
  | "link"

export type ButtonSize =
  | "default"
  | "xs"
  | "sm"
  | "lg"
  | "icon"
  | "icon-xs"
  | "icon-sm"
  | "icon-lg"

export type ButtonProps = {
  variant?: ButtonVariant
  size?: ButtonSize
  disabled?: boolean
  /** Runs when the button is pressed by pointer, touch or keyboard. Web passes event details; the contract promises none. */
  onClick?: () => void
  /** The accessible name when the content has no text, such as an icon-only button. */
  "aria-label"?: string
  children?: ReactNode
}
