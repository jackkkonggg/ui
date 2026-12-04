import {
  BookOpenTextIcon as BookOpenCheck,
  GitBranchIcon,
  MagnifyingGlassIcon as SearchIcon,
} from "@phosphor-icons/react/dist/ssr"

import {
  Marker,
  MarkerContent,
  MarkerIcon,
} from "@/styles/ui-sdk-vega/ui/marker"

export function MarkerIconDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-12 py-12">
      <Marker>
        <MarkerIcon>
          <GitBranchIcon />
        </MarkerIcon>
        <MarkerContent>Switched to a new branch</MarkerContent>
      </Marker>
      <Marker variant="separator">
        <MarkerIcon>
          <SearchIcon />
        </MarkerIcon>
        <MarkerContent>Explored 4 files</MarkerContent>
      </Marker>
      <Marker className="flex-col">
        <MarkerIcon>
          <BookOpenCheck />
        </MarkerIcon>
        <MarkerContent>Syncing completed</MarkerContent>
      </Marker>
    </div>
  )
}
