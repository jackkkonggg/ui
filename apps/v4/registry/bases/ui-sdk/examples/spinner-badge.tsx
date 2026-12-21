import { Badge } from "@/registry/bases/ui-sdk/ui/badge"
import { Spinner } from "@/registry/bases/ui-sdk/ui/spinner"

export default function SpinnerBadge() {
  return (
    <div className="flex items-center gap-4">
      <Badge>
        <Spinner />
        Syncing
      </Badge>
      <Badge variant="secondary">
        <Spinner />
        Updating
      </Badge>
      <Badge variant="outline">
        <Spinner />
        Processing
      </Badge>
    </div>
  )
}
