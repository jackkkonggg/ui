import { MagnifyingGlassIcon as SearchIcon } from "@phosphor-icons/react/dist/ssr"

import { Button } from "@/styles/ui-sdk-vega/ui/button"
import { ButtonGroup } from "@/styles/ui-sdk-vega/ui/button-group"
import { Input } from "@/styles/ui-sdk-vega/ui/input"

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
