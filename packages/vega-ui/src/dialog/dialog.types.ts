import type { OverlayModal } from "../overlay/overlay-model"
import type {
  FocusingContentProps,
  ModalOverlayRootProps,
  OverlayCloseProps,
  OverlaySlotProps,
  OverlayTriggerProps,
} from "../overlay/overlay.types"

/**
 * The Dialog contract shared by the web registry and React Native hosts. Compound parts, as on web. Behaviour lives in
 * `overlay-model.ts`: focus starts on the first focusable element, Tab wraps inside, and Escape, a Close part or a press
 * on the backdrop close it and return focus to the trigger.
 */
export type DialogProps = ModalOverlayRootProps & {
  /** `false` sits beside the page: focus may leave and presses outside keep it open. Defaults to `true`. */
  modal?: OverlayModal
}
export type DialogTriggerProps = OverlayTriggerProps
export type DialogContentProps = FocusingContentProps & {
  /** Adds a labelled close button in the corner. Defaults to `true`. */
  showCloseButton?: boolean
}
export type DialogHeaderProps = OverlaySlotProps
export type DialogFooterProps = OverlaySlotProps & {
  /** Adds a Close button at the end of the footer. Defaults to `false`. */
  showCloseButton?: boolean
}
export type DialogTitleProps = OverlaySlotProps
export type DialogDescriptionProps = OverlaySlotProps
export type DialogCloseProps = OverlayCloseProps
