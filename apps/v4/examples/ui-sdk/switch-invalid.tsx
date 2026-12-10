import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
} from "@/styles/ui-sdk-vega/ui/field"
import { Switch } from "@/styles/ui-sdk-vega/ui/switch"

export function SwitchInvalid() {
  return (
    <Field orientation="horizontal" className="max-w-sm px-3" data-invalid>
      <FieldContent>
        <FieldLabel htmlFor="switch-terms">
          Accept terms and conditions
        </FieldLabel>
        <FieldDescription>
          You must accept the terms and conditions to continue.
        </FieldDescription>
      </FieldContent>
      <Switch id="switch-terms" aria-invalid />
    </Field>
  )
}
