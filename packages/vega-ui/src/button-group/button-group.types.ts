import type { ReactNode } from "react"

/**
 * The ButtonGroup contract shared by every host: web (`apps/v4/registry/bases/ui-sdk/ui`) and React Native
 * (`packages/vega-native`). Hosts accept at least these props with these meanings and may add platform props
 * (`className` on web, `testID` or `style` on native), but never rename or reinterpret these.
 */
export type ButtonGroupOrientation = "horizontal" | "vertical"

export type ButtonGroupProps = {
  orientation?: ButtonGroupOrientation
  children: ReactNode
}
