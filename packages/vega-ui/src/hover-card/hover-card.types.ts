import type {
  AnchoredContentProps,
  HoverOverlayRootProps,
  OverlayTriggerProps,
} from "../overlay/overlay.types"

/**
 * The HoverCard contract: a preview of a link on hover or keyboard focus. Opens after 600 ms either way, closes 300 ms
 * after the pointer leaves, Tab moves into it and past it closes it, and Escape closes it (see `overlay-model.ts`).
 */
export type HoverCardProps = HoverOverlayRootProps
export type HoverCardTriggerProps = OverlayTriggerProps
export type HoverCardContentProps = AnchoredContentProps
