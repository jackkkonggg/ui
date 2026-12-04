import {
  CheckCircleIcon as BadgeCheck,
  BookmarkIcon,
} from "@phosphor-icons/react/dist/ssr"

import { Badge } from "@/styles/ui-sdk-vega/ui/badge"

export function BadgeWithIconLeft() {
  return (
    <div className="flex flex-wrap gap-2">
      <Badge variant="secondary">
        <BadgeCheck data-icon="inline-start" />
        Verified
      </Badge>
      <Badge variant="outline">
        Bookmark
        <BookmarkIcon data-icon="inline-end" />
      </Badge>
    </div>
  )
}
