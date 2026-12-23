import type { View } from "react-native"

import type { Rect } from "./placement"

/** A view's frame in the window's coordinates. */
function measureView(view: View | null): Promise<Rect | null> {
  return new Promise((resolve) => {
    if (view === null) resolve(null)
    else
      view.measureInWindow((x, y, width, height) =>
        resolve({ x, y, width, height })
      )
  })
}

/**
 * `view`'s frame relative to the overlay layer (`frame`), and the part of the layer a panel stays inside: `area`, such as
 * the page's column beside a sidebar, or the whole layer.
 */
export async function measureInLayer(
  view: View | null,
  frame: View | null,
  area: View | null = frame
): Promise<{ anchor: Rect; bounds: Rect } | null> {
  const [anchor, layer, bounds] = await Promise.all(
    [view, frame, area].map(measureView)
  )
  if (!anchor || !layer || !bounds) return null
  const inLayer = (rect: Rect) => ({
    ...rect,
    x: rect.x - layer.x,
    y: rect.y - layer.y,
  })
  return { anchor: inLayer(anchor), bounds: inLayer(bounds) }
}

/** One pending delayed step (a tooltip showing): scheduling another replaces it. */
export function createTimer() {
  let handle: ReturnType<typeof setTimeout> | null = null
  const cancel = () => {
    if (handle !== null) clearTimeout(handle)
    handle = null
  }
  return {
    schedule(ms: number, run: () => void) {
      cancel()
      handle = setTimeout(run, ms)
    },
    cancel,
  }
}
