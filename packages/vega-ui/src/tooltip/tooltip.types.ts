import type {
  AnchoredContentProps,
  HoverOverlayRootProps,
  OverlayTriggerProps,
} from "../overlay/overlay.types"

/**
 * The Tooltip contract: a short hint on hover or keyboard focus. Opens at once by default (`delay` 0), closes as the
 * pointer leaves, never takes focus, and Escape closes it (see `overlay-model.ts`).
 */
export type TooltipProps = HoverOverlayRootProps
export type TooltipTriggerProps = OverlayTriggerProps
export type TooltipContentProps = AnchoredContentProps
