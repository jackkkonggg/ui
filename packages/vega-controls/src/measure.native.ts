import type { View } from "react-native"

import type { Rect, Size } from "./placement"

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

/** `view`'s frame relative to the overlay layer (`frame`), and the layer's size: the bounds a panel stays inside. */
export async function measureInLayer(
  view: View | null,
  frame: View | null
): Promise<{ anchor: Rect; bounds: Size } | null> {
  const [anchor, layer] = await Promise.all([
    measureView(view),
    measureView(frame),
  ])
  if (anchor === null || layer === null) return null
  return {
    anchor: { ...anchor, x: anchor.x - layer.x, y: anchor.y - layer.y },
    bounds: { width: layer.width, height: layer.height },
  }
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
