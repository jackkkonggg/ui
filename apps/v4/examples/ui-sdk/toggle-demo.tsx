import { BookmarkIcon } from "@phosphor-icons/react/dist/ssr"

import { Toggle } from "@/styles/ui-sdk-vega/ui/toggle"

export function ToggleDemo() {
  return (
    <Toggle aria-label="Toggle bookmark" size="sm" variant="outline">
      <BookmarkIcon className="group-aria-pressed/toggle:hidden" />
      <BookmarkIcon
        weight="fill"
        className="hidden group-aria-pressed/toggle:block"
      />
      Bookmark
    </Toggle>
  )
}
