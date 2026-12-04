import { MagnifyingGlassIcon as SearchIcon } from "@phosphor-icons/react/dist/ssr"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/styles/ui-sdk-vega/ui/input-group"
import { Kbd } from "@/styles/ui-sdk-vega/ui/kbd"

export function InputGroupKbd() {
  return (
    <InputGroup className="max-w-sm">
      <InputGroupInput placeholder="Search..." />
      <InputGroupAddon>
        <SearchIcon className="text-muted-foreground" />
      </InputGroupAddon>
      <InputGroupAddon align="inline-end">
        <Kbd>⌘K</Kbd>
      </InputGroupAddon>
    </InputGroup>
  )
}
