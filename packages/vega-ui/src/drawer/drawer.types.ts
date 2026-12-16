import type {
  FocusingContentProps,
  ModalOverlayRootProps,
  OverlayCloseProps,
  OverlaySlotProps,
  OverlayTriggerProps,
} from "../overlay/overlay.types"

/**
 * The Drawer contract: a panel dragged in from an edge. Keyboard and dismissal behave as Dialog does (see
 * `overlay-model.ts`); dragging, snap points and their physics are each platform's own.
 */
export type DrawerSwipeDirection = "up" | "down" | "left" | "right"
export type DrawerProps = ModalOverlayRootProps & {
  /** Defaults to `true`. `false` leaves the page usable and drops the backdrop. */
  modal?: boolean
  /** The way the drawer swipes out; it comes from the opposite edge. Defaults to `"down"`. */
  swipeDirection?: DrawerSwipeDirection
  /** Shows the grab handle. Defaults to `false` on web. */
  showSwipeHandle?: boolean
}
export type DrawerTriggerProps = OverlayTriggerProps
export type DrawerContentProps = FocusingContentProps
export type DrawerHeaderProps = OverlaySlotProps
export type DrawerFooterProps = OverlaySlotProps
export type DrawerTitleProps = OverlaySlotProps
export type DrawerDescriptionProps = OverlaySlotProps
export type DrawerCloseProps = OverlayCloseProps
