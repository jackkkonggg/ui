import { Field, FieldLabel } from "@/styles/ui-sdk-vega/ui/field"
import { Switch } from "@/styles/ui-sdk-vega/ui/switch"

export function SwitchDisabled() {
  return (
    <Field orientation="horizontal" data-disabled className="w-fit">
      <Switch id="switch-disabled-unchecked" disabled />
      <FieldLabel htmlFor="switch-disabled-unchecked">Disabled</FieldLabel>
    </Field>
  )
}
