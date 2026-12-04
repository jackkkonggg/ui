import Link from "next/link"
import { ArrowRightIcon } from "@phosphor-icons/react/ssr"

import { Badge } from "@/styles/ui-sdk-vega/ui/badge"

export function Announcement() {
  return (
    <Badge
      render={<Link href="/docs/changelog" />}
      variant="secondary"
      className="bg-muted"
    >
      Trace, Code Block and AI Elements <ArrowRightIcon />
    </Badge>
  )
}
