import {
  TextBIcon as BoldIcon,
  TextItalicIcon as ItalicIcon,
  TextUnderlineIcon as UnderlineIcon,
} from "@phosphor-icons/react/dist/ssr"

import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/styles/ui-sdk-vega/ui/toggle-group"

export function ToggleGroupVertical() {
  return (
    <ToggleGroup
      multiple
      orientation="vertical"
      spacing={1}
      defaultValue={["bold", "italic"]}
    >
      <ToggleGroupItem value="bold" aria-label="Toggle bold">
        <BoldIcon />
      </ToggleGroupItem>
      <ToggleGroupItem value="italic" aria-label="Toggle italic">
        <ItalicIcon />
      </ToggleGroupItem>
      <ToggleGroupItem value="underline" aria-label="Toggle underline">
        <UnderlineIcon />
      </ToggleGroupItem>
    </ToggleGroup>
  )
}
