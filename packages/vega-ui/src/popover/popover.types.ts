import type { OverlayModal } from "../overlay/overlay-model"
import type {
  AnchoredContentProps,
  OverlayInitialFocus,
  OverlayRootProps,
  OverlaySlotProps,
  OverlayTriggerProps,
} from "../overlay/overlay.types"

/**
 * The Popover contract: content anchored to its trigger. Non-modal by default: focus starts on the first focusable
 * element, Shift+Tab from it returns to the trigger, Tab past the end leaves and closes, and the trigger, Escape or a
 * press outside close it (see `overlay-model.ts`).
 */
export type PopoverProps = OverlayRootProps & {
  /** Defaults to `false`. */
  modal?: OverlayModal
}
export type PopoverTriggerProps = OverlayTriggerProps
export type PopoverContentProps = AnchoredContentProps & {
  initialFocus?: OverlayInitialFocus
}
export type PopoverHeaderProps = OverlaySlotProps
export type PopoverTitleProps = OverlaySlotProps
export type PopoverDescriptionProps = OverlaySlotProps
