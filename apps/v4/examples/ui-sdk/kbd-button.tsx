import { Button } from "@/styles/ui-sdk-vega/ui/button"
import { Kbd } from "@/styles/ui-sdk-vega/ui/kbd"

export default function KbdButton() {
  return (
    <Button variant="outline">
      Accept{" "}
      <Kbd data-icon="inline-end" className="translate-x-0.5">
        ⏎
      </Kbd>
    </Button>
  )
}
