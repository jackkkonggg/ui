import { Field, FieldLabel } from "@/styles/ui-sdk-vega/ui/field"
import { Switch } from "@/styles/ui-sdk-vega/ui/switch"

export default function FieldSwitch() {
  return (
    <Field orientation="horizontal" className="w-fit">
      <FieldLabel htmlFor="2fa">Multi-factor authentication</FieldLabel>
      <Switch id="2fa" />
    </Field>
  )
}
