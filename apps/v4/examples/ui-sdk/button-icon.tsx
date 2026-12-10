import { ArrowCircleUpIcon as CircleFadingArrowUpIcon } from "@phosphor-icons/react/dist/ssr"

import { Button } from "@/styles/ui-sdk-vega/ui/button"

export default function ButtonIcon() {
  return (
    <Button aria-label="Move up" variant="outline" size="icon">
      <CircleFadingArrowUpIcon />
    </Button>
  )
}
