import { BookmarkIcon } from "@phosphor-icons/react/ssr"

import { Toggle } from "@/registry/bases/ui-sdk/ui/toggle"

export default function ToggleDemo() {
  return (
    <Toggle
      aria-label="Toggle bookmark"
      size="sm"
      variant="outline"
      className="aria-pressed:bg-transparent"
    >
      <BookmarkIcon className="group-aria-pressed/toggle:text-blue-500" />
      Bookmark
    </Toggle>
  )
}
