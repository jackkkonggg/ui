import {
  GitBranchIcon,
  MagnifyingGlassIcon as SearchIcon,
} from "@phosphor-icons/react/dist/ssr"

import {
  Marker,
  MarkerContent,
  MarkerIcon,
} from "@/styles/ui-sdk-vega/ui/marker"
import { Spinner } from "@/styles/ui-sdk-vega/ui/spinner"

export function MarkerDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-8 py-12">
      <Marker>
        <MarkerIcon>
          <GitBranchIcon />
        </MarkerIcon>
        <MarkerContent>Switched to a new branch</MarkerContent>
      </Marker>
      <Marker role="status">
        <MarkerIcon>
          <Spinner />
        </MarkerIcon>
        <MarkerContent className="text-muted-foreground">
          Thinking...
        </MarkerContent>
      </Marker>
      <Marker variant="separator">
        <MarkerContent>Conversation compacted</MarkerContent>
      </Marker>
      <Marker>
        <MarkerIcon>
          <SearchIcon />
        </MarkerIcon>
        <MarkerContent>Explored 4 files</MarkerContent>
      </Marker>
    </div>
  )
}
