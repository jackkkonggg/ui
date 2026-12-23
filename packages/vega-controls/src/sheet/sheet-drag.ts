import type { OverlayInsets } from "../overlay.types"
import { sheet as recipe } from "../recipes"

/** A quarter of the sheet dragged down closes it on release, as does a flick faster than this, in points per ms. */
const CLOSE_SHARE = 0.25
const CLOSE_VELOCITY = 0.5
/** Dragged up past its rest, the sheet follows a tenth of the way. */
const OVERDRAG = 0.1

/** Where a drag of `dy` points puts the sheet: down follows the finger, up resists. */
export function sheetOffset(dy: number): number {
  return dy >= 0 ? dy : dy * OVERDRAG
}

/** Released after a drag of `dy` points at `vy` points per ms, over a sheet `height` points tall: close or settle. */
export function sheetRelease(
  dy: number,
  vy: number,
  height: number
): "close" | "settle" {
  if (dy <= 0) return "settle"
  return dy > height * CLOSE_SHARE || vy > CLOSE_VELOCITY ? "close" : "settle"
}

/** A drag moves the sheet once it goes this far, more down than across; a shorter touch stays a press. */
export function sheetDragStarts(dx: number, dy: number): boolean {
  return Math.abs(dy) > 6 && Math.abs(dy) > Math.abs(dx)
}

/** The list keeps vertical travel until it reaches its top. The header always drags the panel. */
export function sheetGesture(
  dx: number,
  dy: number,
  startX: number,
  scrollY: number,
  header: boolean
) {
  if (startX <= 24 && dx > 8 && dx > Math.abs(dy)) return "back"
  if (sheetDragStarts(dx, dy) && (header || (dy > 0 && scrollY <= 0)))
    return "sheet"
  return "scroll"
}

/** Bottom obstructions are heights from the same edge, including any safe area they cover. */
export function sheetGeometry(height: number, insets: OverlayInsets) {
  const available = Math.max(0, height - insets.keyboard)
  return {
    cap: Math.max(
      0,
      Math.min(available * recipe.capFraction, available - insets.top)
    ),
    padding: Math.max(0, insets.bottom - insets.keyboard),
  }
}

/** PanResponder sets x0 only on grant and resets the travel there. Remember where the touch began. */
export function createSheetDrag() {
  let scrollY = 0
  let header = false
  let back = false
  let startX = 0
  return {
    start(x: number) {
      startX = x
      back = false
      header = false
      return false
    },
    startHeader() {
      header = true
    },
    scroll(y: number) {
      scrollY = y
    },
    capture(dx: number, dy: number) {
      const gesture = sheetGesture(dx, dy, startX, scrollY, header)
      if (gesture === "scroll") return false
      back = gesture === "back"
      return true
    },
    offset(dx: number, dy: number) {
      return sheetOffset(back ? dx : dy)
    },
    release(
      dx: number,
      dy: number,
      vx: number,
      vy: number,
      width: number,
      height: number
    ) {
      const outcome = back
        ? sheetRelease(dx, vx, width)
        : sheetRelease(dy, vy, height)
      return outcome === "settle" ? "settle" : back ? "back" : "drag"
    },
  }
}
