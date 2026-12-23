import type { OverlayAlign, OverlaySide } from "./overlay.types"

export type Rect = { x: number; y: number; width: number; height: number }
export type Size = { width: number; height: number }

/** The point of a panel, from its corner, that it grows from: on the anchor, so it seems to come out of it. */
export type Origin = { x: number; y: number }

/**
 * Where a panel goes: its top-left corner, the side it ended on, and the height it may take there (`maxHeight`:
 * the room between its anchor and the window's margin, as Base UI's `--available-height`).
 */
export type Placement = {
  left: number
  top: number
  side: OverlaySide
  maxHeight: number
  origin: Origin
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
  bounds: Rect
  side: OverlaySide
  align: OverlayAlign
  gap: number
  margin: number
  cut?: boolean
}): Placement {
  const inside = within(bounds, margin)
  const below = anchor.y + anchor.height + gap
  const roomBelow = inside.bottom - below
  const roomAbove = anchor.y - gap - inside.top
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
    inside.top,
    inside.bottom - height
  )
  const alignedTo = (edge: OverlayAlign) =>
    edge === "start"
      ? anchor.x
      : edge === "end"
        ? anchor.x + anchor.width - panel.width
        : anchor.x + (anchor.width - panel.width) / 2
  const fits = (x: number) =>
    x >= inside.left && x + panel.width <= inside.right
  // Base UI flips the alignment before it shifts: an end-aligned panel that would leave the window lines up with
  // the anchor's start instead, when that fits.
  const opposite = align === "start" ? "end" : align === "end" ? "start" : align
  const edge =
    fits(alignedTo(align)) || !fits(alignedTo(opposite)) ? align : opposite
  const aligned = alignedTo(edge)
  const left = clamp(aligned, inside.left, inside.right - panel.width)
  return {
    left,
    top,
    side: resolved,
    maxHeight,
    origin: {
      x: growsFrom(
        edge,
        { start: anchor.x - left, size: anchor.width },
        panel.width,
        left - aligned
      ),
      y: resolved === "bottom" ? -gap : height + gap,
    },
  }
}

/**
 * Along its anchor a panel grows from the edge the two share, or from the anchor's centre when centred or moved off
 * that edge to stay in bounds.
 */
function growsFrom(
  align: OverlayAlign,
  anchor: { start: number; size: number },
  panel: number,
  moved: number
) {
  if (align === "center" || Math.abs(moved) > 1)
    return clamp(anchor.start + anchor.size / 2, 0, panel)
  return align === "start" ? 0 : panel
}

const within = (bounds: Rect, margin: number) => ({
  left: bounds.x + margin,
  right: bounds.x + bounds.width - margin,
  top: bounds.y + margin,
  bottom: bounds.y + bounds.height - margin,
})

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
  bounds: Rect
  gap: number
  offset: number
  margin: number
}): { left: number; top: number; side: "end" | "start"; origin: Origin } {
  const inside = within(bounds, margin)
  const after = anchor.x + anchor.width + gap
  const before = anchor.x - gap - panel.width
  const side =
    after + panel.width <= inside.right || before < inside.left
      ? "end"
      : "start"
  const top = clamp(anchor.y - offset, inside.top, inside.bottom - panel.height)
  return {
    left: clamp(
      side === "end" ? after : before,
      inside.left,
      inside.right - panel.width
    ),
    top,
    side,
    origin: {
      x: side === "end" ? -gap : panel.width + gap,
      y: growsFrom(
        "start",
        { start: anchor.y - top, size: anchor.height },
        panel.height,
        top - (anchor.y - offset)
      ),
    },
  }
}

/** `value` kept between `min` and `max`; `min` wins when the range is empty (a panel larger than its bounds). */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(value, max))
}
