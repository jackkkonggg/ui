import { TextItalicIcon as Italic } from "@phosphor-icons/react/ssr"

import { Toggle } from "@/registry/bases/ui-sdk/ui/toggle"

export default function ToggleOutline() {
  return (
    <Toggle variant="outline" aria-label="Toggle italic">
      <Italic />
    </Toggle>
  )
}
