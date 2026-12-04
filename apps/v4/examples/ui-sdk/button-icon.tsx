import { ArrowCircleUpIcon as CircleFadingArrowUpIcon } from "@phosphor-icons/react/dist/ssr"

import { Button } from "@/styles/ui-sdk-vega/ui/button"

export default function ButtonIcon() {
  return (
    <Button variant="outline" size="icon">
      <CircleFadingArrowUpIcon />
    </Button>
  )
}
