import { BookmarkIcon, HeartIcon, StarIcon } from "@phosphor-icons/react/ssr"

import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/registry/bases/ui-sdk/ui/toggle-group"

export default function ToggleGroupSpacing() {
  return (
    <ToggleGroup multiple variant="outline" spacing={2} size="sm">
      <ToggleGroupItem
        value="star"
        aria-label="Toggle star"
        className="aria-pressed:bg-transparent"
      >
        <StarIcon className="group-aria-pressed/toggle:text-yellow-500" />
        Star
      </ToggleGroupItem>
      <ToggleGroupItem
        value="heart"
        aria-label="Toggle heart"
        className="aria-pressed:bg-transparent"
      >
        <HeartIcon className="group-aria-pressed/toggle:text-red-500" />
        Heart
      </ToggleGroupItem>
      <ToggleGroupItem
        value="bookmark"
        aria-label="Toggle bookmark"
        className="aria-pressed:bg-transparent"
      >
        <BookmarkIcon className="group-aria-pressed/toggle:text-blue-500" />
        Bookmark
      </ToggleGroupItem>
    </ToggleGroup>
  )
}
