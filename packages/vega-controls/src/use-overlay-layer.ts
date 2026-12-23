import { useState } from "react"

import { overlayLayer } from "./overlay-layer"

/**
 * Web: the element a sheet or drawer is drawn in, found each time it opens from where it stands in the page (the ref
 * goes on an element there) and kept while it leaves. A player's stage names itself `data-sheet-layer`, so what it opens
 * stays in sight as it goes full screen.
 */
export function useOverlayLayer(open: boolean) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const [layer, setLayer] = useState<HTMLElement | null>(null)
  const [shown, setShown] = useState(false)
  if (open !== shown && (anchor || !open)) {
    setShown(open)
    if (open)
      setLayer(
        anchor?.closest<HTMLElement>("[data-menu-layer], [data-sheet-layer]") ??
          overlayLayer(anchor)
      )
  }
  return [layer ?? undefined, setAnchor] as const
}
