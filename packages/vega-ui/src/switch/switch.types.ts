/**
 * The Switch contract shared by every host: web (`apps/v4/registry/bases/ui-sdk/ui`) and React Native
 * (`packages/vega-native`). Hosts accept at least these props with these meanings and may add platform props
 * (`className` on web, `testID` or `style` on native), but never rename or reinterpret these.
 */
export type SwitchSize = "sm" | "default"

export type SwitchProps = {
  /** Links the control to a `Label` whose `htmlFor` matches, which names it and activates it when pressed. */
  id?: string
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
  size?: SwitchSize
  "aria-label"?: string
}
