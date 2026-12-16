/**
 * The Checkbox contract shared by every host: web (`apps/v4/registry/bases/ui-sdk/ui`) and React Native
 * (`packages/vega-native`). Hosts accept at least these props with these meanings and may add platform props
 * (`className` on web, `testID` or `style` on native), but never rename or reinterpret these.
 */
/** `"indeterminate"` shows a dash, for a parent whose children are partly checked. */
export type CheckboxCheckedState = boolean | "indeterminate"

export type CheckboxProps = {
  /** Links the control to a `Label` whose `htmlFor` matches, which names it and activates it when pressed. */
  id?: string
  checked?: CheckboxCheckedState
  defaultChecked?: CheckboxCheckedState
  /**
   * Called with the state the person chose: pressing an indeterminate checkbox checks it. ui-sdk types its callback
   * as receiving `"indeterminate"` too, but only a form reset to an indeterminate `defaultChecked` emits it, which
   * Vega screens don't use, so the contract promises a boolean.
   */
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
  "aria-label"?: string
}
