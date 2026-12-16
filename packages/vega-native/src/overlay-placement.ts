export type OverlaySide = "top" | "right" | "bottom" | "left"
export type OverlayAlign = "start" | "center" | "end"
export type Frame = { x: number; y: number; width: number; height: number }

export function anchoredFrame(
  bounds: Frame,
  trigger: Frame,
  panelHeight: number,
  preferredWidth = trigger.width,
  side: OverlaySide = "bottom",
  align: OverlayAlign = "start",
  anchorOffsetY?: number,
  gap = 4,
  bottomInset = 0,
  /** Shift along the side, as web's `alignOffset`. */
  alignOffset = 0
) {
  const margin = 8
  const width = Math.max(1, Math.min(preferredWidth, bounds.width - margin * 2))
  const x = trigger.x - bounds.x,
    y = trigger.y - bounds.y
  const fraction = align === "center" ? 0.5 : align === "end" ? 1 : 0
  const clamp = (value: number, max: number) =>
    Math.max(margin, Math.min(value, max))
  if (side === "left" || side === "right") {
    const leftSpace = x - gap - margin
    const rightSpace = bounds.width - x - trigger.width - gap - margin
    const left =
      side === "left"
        ? leftSpace >= width || leftSpace > rightSpace
        : rightSpace < width && leftSpace > rightSpace
    return {
      left: clamp(
        left ? x - gap - width : x + trigger.width + gap,
        bounds.width - margin - width
      ),
      top: clamp(
        y + (trigger.height - panelHeight) * fraction + alignOffset,
        bounds.height - margin - panelHeight
      ),
      width,
      maxHeight: Math.max(1, bounds.height - margin * 2),
    }
  }
  const left = clamp(
    x + (trigger.width - width) * fraction + alignOffset,
    bounds.width - margin - width
  )
  if (anchorOffsetY !== undefined) {
    const top = clamp(y + anchorOffsetY, bounds.height - margin - panelHeight)
    return {
      left,
      top,
      width,
      maxHeight: Math.max(1, bounds.height - top - margin),
    }
  }
  const above = Math.max(0, y - gap - margin)
  const top = y + trigger.height + gap
  const below = Math.max(0, bounds.height - top - margin)
  const opensAbove =
    side === "top"
      ? panelHeight <= above || above > below
      : panelHeight > below && above > below
  return {
    left,
    width,
    ...(opensAbove
      ? { bottom: bounds.height + bottomInset - above - margin }
      : { top }),
    maxHeight: Math.max(
      1,
      panelHeight ? (opensAbove ? above : below) : Math.max(above, below)
    ),
  }
}
