import { PlusIcon as IconPlus } from "@phosphor-icons/react/ssr"

import { Button } from "@/registry/bases/ui-sdk/ui/button"
import {
  ButtonGroup,
  ButtonGroupSeparator,
} from "@/registry/bases/ui-sdk/ui/button-group"

export default function ButtonGroupSplit() {
  return (
    <ButtonGroup>
      <Button variant="secondary">Button</Button>
      <ButtonGroupSeparator />
      <Button aria-label="Add" size="icon" variant="secondary">
        <IconPlus />
      </Button>
    </ButtonGroup>
  )
}
