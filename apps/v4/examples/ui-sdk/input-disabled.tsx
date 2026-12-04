import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/styles/ui-sdk-vega/ui/field"
import { Input } from "@/styles/ui-sdk-vega/ui/input"

export function InputDisabled() {
  return (
    <Field data-disabled>
      <FieldLabel htmlFor="input-demo-disabled">Email</FieldLabel>
      <Input
        id="input-demo-disabled"
        type="email"
        placeholder="Email"
        disabled
      />
      <FieldDescription>This field is currently disabled.</FieldDescription>
    </Field>
  )
}
