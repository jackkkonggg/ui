import { TextItalicIcon as Italic } from "@phosphor-icons/react/ssr"

import { Toggle } from "@/registry/bases/ui-sdk/ui/toggle"

export default function ToggleWithText() {
  return (
    <Toggle aria-label="Toggle italic">
      <Italic />
      Italic
    </Toggle>
  )
}
