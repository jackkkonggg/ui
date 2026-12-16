import type { OverlayModal } from "../overlay/overlay-model"
import type {
  FocusingContentProps,
  ModalOverlayRootProps,
  OverlayCloseProps,
  OverlaySide,
  OverlaySlotProps,
  OverlayTriggerProps,
} from "../overlay/overlay.types"

/** The Sheet contract: a dialog that slides in from an edge. Behaves as Dialog does (see `overlay-model.ts`). */
export type SheetProps = ModalOverlayRootProps & { modal?: OverlayModal }
export type SheetTriggerProps = OverlayTriggerProps
export type SheetContentProps = FocusingContentProps & {
  /** The edge it comes from. Defaults to `"right"`. */
  side?: OverlaySide
  /** Adds a labelled close button in the corner. Defaults to `true`. */
  showCloseButton?: boolean
}
export type SheetHeaderProps = OverlaySlotProps
export type SheetFooterProps = OverlaySlotProps
export type SheetTitleProps = OverlaySlotProps
export type SheetDescriptionProps = OverlaySlotProps
export type SheetCloseProps = OverlayCloseProps
