import { Checkbox } from "@/styles/ui-sdk-vega/ui/checkbox"
import { Field, FieldGroup, FieldLabel } from "@/styles/ui-sdk-vega/ui/field"

export function CheckboxBasic() {
  return (
    <FieldGroup className="mx-auto w-full max-w-56">
      <Field orientation="horizontal">
        <Checkbox id="terms-checkbox-basic" name="terms-checkbox-basic" />
        <FieldLabel htmlFor="terms-checkbox-basic">
          Accept terms and conditions
        </FieldLabel>
      </Field>
    </FieldGroup>
  )
}
