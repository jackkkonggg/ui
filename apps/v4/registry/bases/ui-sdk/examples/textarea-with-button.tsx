import { Button } from "@/registry/bases/ui-sdk/ui/button"
import { Textarea } from "@/registry/bases/ui-sdk/ui/textarea"

export default function TextareaWithButton() {
  return (
    <div className="grid w-full gap-2">
      <Textarea placeholder="Type your message here." />
      <Button>Send message</Button>
    </div>
  )
}
