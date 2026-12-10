import { ArrowCircleUpIcon as CircleFadingArrowUpIcon } from "@phosphor-icons/react/ssr"

import { Button } from "@/registry/bases/ui-sdk/ui/button"

export default function ButtonIcon() {
  return (
    <Button aria-label="Move up" variant="outline" size="icon">
      <CircleFadingArrowUpIcon />
    </Button>
  )
}
