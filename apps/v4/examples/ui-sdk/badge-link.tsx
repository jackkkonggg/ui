import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr"

import { Badge } from "@/styles/ui-sdk-vega/ui/badge"

export function BadgeAsLink() {
  return (
    <Badge render={<a href="#link" />}>
      Open Link <ArrowUpRightIcon data-icon="inline-end" />
    </Badge>
  )
}
