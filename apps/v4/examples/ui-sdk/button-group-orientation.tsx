import { MinusIcon, PlusIcon } from "@phosphor-icons/react/dist/ssr"

import { Button } from "@/styles/ui-sdk-vega/ui/button"
import { ButtonGroup } from "@/styles/ui-sdk-vega/ui/button-group"

export default function ButtonGroupOrientation() {
  return (
    <ButtonGroup
      orientation="vertical"
      aria-label="Media controls"
      className="h-fit"
    >
      <Button aria-label="Increase" variant="outline" size="icon">
        <PlusIcon />
      </Button>
      <Button aria-label="Decrease" variant="outline" size="icon">
        <MinusIcon />
      </Button>
    </ButtonGroup>
  )
}
