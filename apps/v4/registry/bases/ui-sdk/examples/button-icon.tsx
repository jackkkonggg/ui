import { ArrowCircleUpIcon as CircleFadingArrowUpIcon } from "@phosphor-icons/react/ssr"

import { Button } from "@/registry/bases/ui-sdk/ui/button"

export default function ButtonIcon() {
  return (
    <Button variant="outline" size="icon">
      <CircleFadingArrowUpIcon />
    </Button>
  )
}
