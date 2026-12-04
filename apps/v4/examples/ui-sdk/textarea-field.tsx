import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/styles/ui-sdk-vega/ui/field"
import { Textarea } from "@/styles/ui-sdk-vega/ui/textarea"

export function TextareaField() {
  return (
    <Field>
      <FieldLabel htmlFor="textarea-message">Message</FieldLabel>
      <FieldDescription>Enter your message below.</FieldDescription>
      <Textarea id="textarea-message" placeholder="Type your message here." />
    </Field>
  )
}
