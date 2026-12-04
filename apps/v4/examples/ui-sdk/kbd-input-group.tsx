import { MagnifyingGlassIcon as SearchIcon } from "@phosphor-icons/react/dist/ssr"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/styles/ui-sdk-vega/ui/input-group"
import { Kbd } from "@/styles/ui-sdk-vega/ui/kbd"

export default function KbdInputGroup() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-6">
      <InputGroup>
        <InputGroupInput placeholder="Search..." />
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupAddon align="inline-end">
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}
