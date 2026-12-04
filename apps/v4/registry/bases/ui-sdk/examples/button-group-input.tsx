import { MagnifyingGlassIcon as SearchIcon } from "@phosphor-icons/react/ssr"

import { Button } from "@/registry/bases/ui-sdk/ui/button"
import { ButtonGroup } from "@/registry/bases/ui-sdk/ui/button-group"
import { Input } from "@/registry/bases/ui-sdk/ui/input"

export default function ButtonGroupInput() {
  return (
    <ButtonGroup>
      <Input placeholder="Search..." />
      <Button variant="outline" aria-label="Search">
        <SearchIcon />
      </Button>
    </ButtonGroup>
  )
}
