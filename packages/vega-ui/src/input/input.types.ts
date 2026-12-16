/**
 * The Input contract shared by every host: web (`apps/v4/registry/bases/ui-sdk/ui`) and React Native
 * (`packages/vega-native`). Hosts accept at least these props with these meanings and may add platform props
 * (`className` on web, `testID` or `style` on native), but never rename or reinterpret these.
 */
export type InputProps = {
  /** Links the control to a `Label` whose `htmlFor` matches, which names it and activates it when pressed. */
  id?: string
  value?: string
  defaultValue?: string
  /** Called with the new text on every edit. Web passes change details too; the contract promises the text only. */
  onValueChange?: (value: string) => void
  placeholder?: string
  disabled?: boolean
  "aria-label"?: string
}
