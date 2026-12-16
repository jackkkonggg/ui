import type { ButtonSize, ButtonVariant } from "../button/button.types"
import type {
  FocusingContentProps,
  OverlayRootProps,
  OverlaySlotProps,
  OverlayTriggerProps,
} from "../overlay/overlay.types"

/**
 * The AlertDialog contract: a modal question that waits for an answer. Focus starts on the first answer (Cancel), Tab
 * wraps between the answers, Escape or an answer closes it, and a press on the backdrop does nothing (see
 * `overlay-model.ts`).
 */
export type AlertDialogProps = OverlayRootProps
export type AlertDialogTriggerProps = OverlayTriggerProps
export type AlertDialogContentProps = FocusingContentProps & {
  size?: "default" | "sm"
}
export type AlertDialogHeaderProps = OverlaySlotProps
export type AlertDialogFooterProps = OverlaySlotProps
export type AlertDialogMediaProps = OverlaySlotProps
export type AlertDialogTitleProps = OverlaySlotProps
export type AlertDialogDescriptionProps = OverlaySlotProps
/** An answer that closes the dialog. `onClick` runs first. */
export type AlertDialogActionProps = {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Runs when the answer is chosen, before the dialog closes. Web passes event details; the contract promises none. */
  onClick?: () => void
  "aria-label"?: string
  children?: OverlaySlotProps["children"]
}
export type AlertDialogCancelProps = AlertDialogActionProps
