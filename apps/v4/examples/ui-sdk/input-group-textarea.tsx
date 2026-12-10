import {
  CodeIcon as IconBrandJavascript,
  CopyIcon as IconCopy,
  ArrowBendDownLeftIcon as IconCornerDownLeft,
  ArrowClockwiseIcon as IconRefresh,
} from "@phosphor-icons/react/dist/ssr"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupTextarea,
} from "@/styles/ui-sdk-vega/ui/input-group"

export default function InputGroupTextareaExample() {
  return (
    <div className="grid w-full max-w-md gap-4">
      <InputGroup>
        <InputGroupTextarea
          id="textarea-code-32"
          placeholder="console.log('Hello, world!');"
          className="min-h-[200px]"
        />
        <InputGroupAddon align="block-end" className="border-t">
          <InputGroupText>Line 1, Column 1</InputGroupText>
          <InputGroupButton size="sm" className="ml-auto" variant="default">
            Run <IconCornerDownLeft />
          </InputGroupButton>
        </InputGroupAddon>
        <InputGroupAddon align="block-start" className="border-b">
          <InputGroupText className="font-mono font-medium">
            <IconBrandJavascript />
            script.js
          </InputGroupText>
          <InputGroupButton
            aria-label="Refresh"
            className="ml-auto"
            size="icon-xs"
          >
            <IconRefresh />
          </InputGroupButton>
          <InputGroupButton aria-label="Copy" variant="ghost" size="icon-xs">
            <IconCopy />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}
