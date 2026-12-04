import { TextUnderlineIcon as Underline } from "@phosphor-icons/react/ssr"

import { Toggle } from "@/registry/bases/ui-sdk/ui/toggle"

export default function ToggleDisabled() {
  return (
    <Toggle aria-label="Toggle italic" disabled>
      <Underline className="h-4 w-4" />
    </Toggle>
  )
}
