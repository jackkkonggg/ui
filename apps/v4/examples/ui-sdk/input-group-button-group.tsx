import { LinkIcon as Link2Icon } from "@phosphor-icons/react/dist/ssr"

import {
  ButtonGroup,
  ButtonGroupText,
} from "@/styles/ui-sdk-vega/ui/button-group"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/styles/ui-sdk-vega/ui/input-group"
import { Label } from "@/styles/ui-sdk-vega/ui/label"

export default function InputGroupButtonGroup() {
  return (
    <div className="grid w-full max-w-sm gap-6">
      <ButtonGroup>
        <ButtonGroupText render={<Label htmlFor="url" />}>
          https://
        </ButtonGroupText>
        <InputGroup>
          <InputGroupInput id="url" />
          <InputGroupAddon align="inline-end">
            <Link2Icon />
          </InputGroupAddon>
        </InputGroup>
        <ButtonGroupText>.com</ButtonGroupText>
      </ButtonGroup>
    </div>
  )
}
