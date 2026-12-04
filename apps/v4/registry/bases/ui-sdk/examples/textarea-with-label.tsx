import { Label } from "@/registry/bases/ui-sdk/ui/label"
import { Textarea } from "@/registry/bases/ui-sdk/ui/textarea"

export default function TextareaWithLabel() {
  return (
    <div className="grid w-full gap-3">
      <Label htmlFor="message">Your message</Label>
      <Textarea placeholder="Type your message here." id="message" />
    </div>
  )
}
