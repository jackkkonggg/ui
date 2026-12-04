import { Button } from "@/styles/ui-sdk-vega/ui/button"
import { Textarea } from "@/styles/ui-sdk-vega/ui/textarea"

export function TextareaButton() {
  return (
    <div className="grid w-full gap-2">
      <Textarea placeholder="Type your message here." />
      <Button>Send message</Button>
    </div>
  )
}
