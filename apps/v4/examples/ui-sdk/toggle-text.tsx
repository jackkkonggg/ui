import { TextItalicIcon as ItalicIcon } from "@phosphor-icons/react/dist/ssr"

import { Toggle } from "@/styles/ui-sdk-vega/ui/toggle"

export function ToggleText() {
  return (
    <Toggle aria-label="Toggle italic">
      <ItalicIcon />
      Italic
    </Toggle>
  )
}
