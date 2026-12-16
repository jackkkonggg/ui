import type { ReactNode } from "react"

/**
 * The Field contract shared by every host: web (`apps/v4/registry/bases/ui-sdk/ui`) and React Native
 * (`packages/vega-native`). Hosts accept at least these props with these meanings and may add platform props
 * (`className` on web, `testID` or `style` on native), but never rename or reinterpret these. Both
 * hosts compose the same parts: a `FieldLabel` names its field's control, and a `FieldDescription` or `FieldError`
 * describes it.
 */
export type FieldOrientation = "vertical" | "horizontal" | "responsive"

export type FieldProps = {
  orientation?: FieldOrientation
  /** Draws the field's label in the destructive colour and marks its controls invalid. */
  "data-invalid"?: boolean
  children: ReactNode
}
/** Labels the control whose `id` matches `htmlFor`; pressing it activates that control, and it names the control. */
export type FieldLabelProps = { htmlFor?: string; children: ReactNode }
export type FieldContentProps = { children: ReactNode }
export type FieldGroupProps = { children: ReactNode }
export type FieldDescriptionProps = { children: ReactNode }
export type FieldErrorProps = { children?: ReactNode }
