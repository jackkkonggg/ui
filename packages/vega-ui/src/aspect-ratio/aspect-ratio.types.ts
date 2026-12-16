import type { ReactNode } from "react"

/**
 * The AspectRatio contract shared by every host: web (`apps/v4/registry/bases/ui-sdk/ui`) and React Native
 * (`packages/vega-native`). Hosts accept at least these props with these meanings and may add platform props
 * (`className` on web, `testID` or `style` on native), but never rename or reinterpret these.
 */
export type AspectRatioProps = {
  /** Width divided by height, such as `16 / 9`. */
  ratio: number
  children?: ReactNode
}
