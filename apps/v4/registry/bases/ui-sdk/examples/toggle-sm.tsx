import { TextItalicIcon as Italic } from "@phosphor-icons/react/ssr"

import { Toggle } from "@/registry/bases/ui-sdk/ui/toggle"

export default function ToggleSm() {
  return (
    <Toggle size="sm" aria-label="Toggle italic">
      <Italic />
    </Toggle>
  )
}
