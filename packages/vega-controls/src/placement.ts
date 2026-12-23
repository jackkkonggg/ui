import type { OverlayAlign, OverlaySide } from "./overlay.types"

export type Rect = { x: number; y: number; width: number; height: number }
export type Size = { width: number; height: number }

/**
 * Where a panel goes: its top-left corner, the side it ended on, and the height it may take there (`maxHeight`:
 * the room between its anchor and the window's margin, as Base UI's `--available-height`).
 */
export type Placement = {
  left: number
  top: number
  side: OverlaySide
  maxHeight: number
}

/**
 * Where a panel anchored to `anchor` goes inside `bounds` (all in the same coordinates): on the requested side
 * with `gap` between them, flipped to the other side when it does not fit there and fits better on the other,
 * aligned to the anchor's start, centre or end (the other edge when that keeps it inside and the asked one does
 * not), then kept `margin` inside the bounds. A panel taller than the room
 * on either side takes the side with more; with `cut` (a list that scrolls) it is cut to that room, otherwise it
 * shifts back into the window. Web's popovers do the same through Base UI's positioner (flip, shift and size).
 */
export function placeAnchored({
  anchor,
  panel,
  bounds,
  side,
  align,
  gap,
  margin,
  cut = false,
}: {
  anchor: Rect
  panel: Size
  bounds: Size
  side: OverlaySide
  align: OverlayAlign
  gap: number
  margin: number
  cut?: boolean
}): Placement {
  const below = anchor.y + anchor.height + gap
  const roomBelow = bounds.height - margin - below
  const roomAbove = anchor.y - gap - margin
  const fitsBelow = roomBelow >= panel.height
  const fitsAbove = roomAbove >= panel.height
  let resolved = side
  if (side === "bottom" && !fitsBelow && (fitsAbove || roomAbove > roomBelow))
    resolved = "top"
  if (side === "top" && !fitsAbove && (fitsBelow || roomBelow > roomAbove))
    resolved = "bottom"
  const maxHeight = Math.max(0, resolved === "bottom" ? roomBelow : roomAbove)
  const height = cut ? Math.min(panel.height, maxHeight) : panel.height
  const top = clamp(
    resolved === "bottom" ? below : anchor.y - gap - height,
    margin,
    bounds.height - margin - height
  )
  const alignedTo = (edge: OverlayAlign) =>
    edge === "start"
      ? anchor.x
      : edge === "end"
        ? anchor.x + anchor.width - panel.width
        : anchor.x + (anchor.width - panel.width) / 2
  const fits = (x: number) =>
    x >= margin && x + panel.width <= bounds.width - margin
  // Base UI flips the alignment before it shifts: an end-aligned panel that would leave the window lines up with
  // the anchor's start instead, when that fits.
  const opposite = align === "start" ? "end" : align === "end" ? "start" : align
  const aligned =
    fits(alignedTo(align)) || !fits(alignedTo(opposite))
      ? alignedTo(align)
      : alignedTo(opposite)
  const left = clamp(aligned, margin, bounds.width - margin - panel.width)
  return { left, top, side: resolved, maxHeight }
}

/**
 * Where a submenu goes beside its row (`anchor`): `gap` past the row's end, or before its start when only that side
 * has room, its top `offset` above the row's so their first lines meet, kept `margin` inside the bounds. Web's
 * submenus do the same through Base UI's positioner (`side="inline-end"`, flip and shift).
 */
export function placeBeside({
  anchor,
  panel,
  bounds,
  gap,
  offset,
  margin,
}: {
  anchor: Rect
  panel: Size
  bounds: Size
  gap: number
  offset: number
  margin: number
}): { left: number; top: number; side: "end" | "start" } {
  const after = anchor.x + anchor.width + gap
  const before = anchor.x - gap - panel.width
  const side =
    after + panel.width <= bounds.width - margin || before < margin
      ? "end"
      : "start"
  return {
    left: clamp(
      side === "end" ? after : before,
      margin,
      bounds.width - margin - panel.width
    ),
    top: clamp(
      anchor.y - offset,
      margin,
      bounds.height - margin - panel.height
    ),
    side,
  }
}

/** `value` kept between `min` and `max`; `min` wins when the range is empty (a panel larger than its bounds). */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(value, max))
}
