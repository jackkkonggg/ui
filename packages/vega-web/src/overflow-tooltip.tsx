"use client"

import {
  useCallback,
  useState,
  type ReactElement,
  type RefCallback,
} from "react"

export type ElementOverflowState = {
  ref: RefCallback<HTMLElement>
  overflowing: boolean
}

export function useElementOverflow(): ElementOverflowState {
  const [overflowing, setOverflowing] = useState(false)
  const ref = useCallback<RefCallback<HTMLElement>>((node) => {
    if (!node) return
    const measure = () => setOverflowing(node.scrollWidth > node.clientWidth)
    measure()
    const resize = new ResizeObserver(measure)
    resize.observe(node)
    // A font or text change can alter scrollWidth without resizing the box.
    const content = new MutationObserver(measure)
    content.observe(node, {
      characterData: true,
      childList: true,
      subtree: true,
      attributeFilter: ["class", "style", "dir"],
    })
    const fonts = node.ownerDocument.fonts
    fonts?.addEventListener("loadingdone", measure)
    fonts?.addEventListener("loadingerror", measure)
    return () => {
      resize.disconnect()
      content.disconnect()
      fonts?.removeEventListener("loadingdone", measure)
      fonts?.removeEventListener("loadingerror", measure)
    }
  }, [])

  return { ref, overflowing }
}

export function OverflowTooltip({
  children,
}: {
  children: (state: ElementOverflowState) => ReactElement
}) {
  const state = useElementOverflow()
  return children(state)
}
