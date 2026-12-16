import { useCallback, useLayoutEffect, useRef } from "react"

type Point = { x: number; y: number }

/**
 * How long after a list appears or its items change a hover-in can still come from a pointer that was already resting
 * there. macOS emits one as soon as a row lays out under the pointer (`updateTrackingAreas`), a frame or two later.
 */
const settleMs = 300

/**
 * Decides which hover-ins are the pointer moving. Web lists (cmdk, ui-sdk listboxes) highlight on pointer movement
 * only, so rows that render under a resting pointer never take the highlight from the keyboard. Native has no
 * mouse-move events, so this reads the pointer's window position from each hover-in instead: after `reset`, a hover-in
 * that arrives while the list settles records where the pointer rests and doesn't count, nor does any later one at
 * that same spot. A hover-in anywhere else means the pointer moved, and from then on every one counts.
 */
export function createHoverIntent() {
  let since = 0
  let rest: Point | null = null
  let moved = false
  return {
    reset(now: number) {
      since = now
      rest = null
      moved = false
    },
    /** Whether a hover-in at `point` (unknown when the platform reports none) counts as the pointer moving. */
    moves(point: Point | undefined, now: number) {
      if (moved || !point) return (moved = true)
      if (rest)
        return rest.x === point.x && rest.y === point.y ? false : (moved = true)
      if (now - since < settleMs) {
        rest = point
        return false
      }
      return (moved = true)
    },
  }
}

/**
 * Whether a row's hover-in should move a list's highlight, per `createHoverIntent`. The list starts over whenever one
 * of `resetOn` changes, like its items, its query or its opening, as the rows under the pointer may have changed. Pass
 * the same number of values on every render.
 */
export function useHoverIntent(resetOn: readonly unknown[]) {
  const intent = useRef(createHoverIntent()).current
  useLayoutEffect(() => intent.reset(Date.now()), [intent, ...resetOn])
  return useCallback(
    (event: unknown) => intent.moves(pointOf(event), Date.now()),
    [intent]
  )
}

function pointOf(event: unknown): Point | undefined {
  const native = (
    event as { nativeEvent?: Record<string, unknown> } | undefined
  )?.nativeEvent
  const x = native?.screenX ?? native?.pageX
  const y = native?.screenY ?? native?.pageY
  return typeof x === "number" && typeof y === "number" ? { x, y } : undefined
}
