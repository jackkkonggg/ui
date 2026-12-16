import type { ReactNode } from "react"

/**
 * The Label contract shared by every host: web (`apps/v4/registry/bases/ui-sdk/ui`) and React Native
 * (`packages/vega-native`). Hosts accept at least these props with these meanings and may add platform props
 * (`className` on web, `testID` or `style` on native), but never rename or reinterpret these.
 */
export type LabelProps = {
  /** The `id` of the control this labels. Pressing the label activates that control, and the label names it. */
  htmlFor?: string
  children: ReactNode
}
