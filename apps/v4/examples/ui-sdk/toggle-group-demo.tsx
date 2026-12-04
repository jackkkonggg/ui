import {
  TextBIcon as Bold,
  TextItalicIcon as Italic,
  TextUnderlineIcon as Underline,
} from "@phosphor-icons/react/dist/ssr"

import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/styles/ui-sdk-vega/ui/toggle-group"

export function ToggleGroupDemo() {
  return (
    <ToggleGroup variant="outline" multiple>
      <ToggleGroupItem value="bold" aria-label="Toggle bold">
        <Bold />
      </ToggleGroupItem>
      <ToggleGroupItem value="italic" aria-label="Toggle italic">
        <Italic />
      </ToggleGroupItem>
      <ToggleGroupItem value="strikethrough" aria-label="Toggle strikethrough">
        <Underline />
      </ToggleGroupItem>
    </ToggleGroup>
  )
}
