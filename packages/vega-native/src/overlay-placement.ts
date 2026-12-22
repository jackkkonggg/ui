import { pressScale } from "@jackkkonggg/vega-tokens"

export type OverlaySide = "top" | "right" | "bottom" | "left"
export type OverlayAlign = "start" | "center" | "end"
export type Frame = { x: number; y: number; width: number; height: number }

/**
 * The box a trigger returns to. Its measured one can still carry the hover or press scale it had when it opened the
 * popup. Layout sizes are whole numbers, so less than a point of difference is rounding; a scale beyond the control's
 * own belongs to something around it.
 */
export function restingFrame(
  measured: Frame,
  layout: { offsetWidth: number; offsetHeight: number }
): Frame {
  const { offsetWidth: width, offsetHeight: height } = layout
  const scale = measured.width / width
  const own =
    Math.abs(measured.width - width) >= 1 &&
    scale > pressScale.press - 0.005 &&
    scale < pressScale.hover + 0.005
  if (!own) return measured
  return {
    x: measured.x + (measured.width - width) / 2,
    y: measured.y + (measured.height - height) / 2,
    width,
    height,
  }
}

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

export type PressLayer<Region> = {
  owner: string
  parent?: string
  modal: boolean
  /** Where the layer counts a press as inside; a layer that reports none can't tell an outside press. */
  regions?: readonly Region[]
  closesOnOutsidePress: boolean
}

/**
 * The layers, topmost first, that a press lands outside of, as web's nested dismissable layers decide: a press inside a
 * layer is inside its parents too, so a press in a popover's tooltip or select list keeps the popover open, and a modal
 * layer stops the walk because nothing beneath it can be pressed. `holds` says whether a region holds the press.
 */
export function layersPressedOutside<Region>(
  layers: readonly PressLayer<Region>[],
  holds: (region: Region) => boolean
): string[] {
  const byOwner = new Map(layers.map((layer) => [layer.owner, layer]))
  const inside = new Set<string>()
  for (const layer of layers) {
    if (!layer.regions?.some(holds)) continue
    for (
      let at: PressLayer<Region> | undefined = layer;
      at && !inside.has(at.owner);
      at = at.parent ? byOwner.get(at.parent) : undefined
    )
      inside.add(at.owner)
  }
  const outside: string[] = []
  for (const layer of [...layers].reverse()) {
    if (layer.modal) break
    if (
      layer.closesOnOutsidePress &&
      layer.regions?.length &&
      !inside.has(layer.owner)
    )
      outside.push(layer.owner)
  }
  return outside
}
