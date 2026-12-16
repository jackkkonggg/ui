import type { ReactNode } from "react"

/**
 * Props every overlay root shares. Each overlay's own contract (`dialog.types.ts` and the rest) builds on these. Hosts
 * accept at least these props with these meanings, and may add platform props, but never rename or reinterpret them.
 */
export type OverlayRootProps = {
  /** Controlled open state. */
  open?: boolean
  /** Uncontrolled initial open state. */
  defaultOpen?: boolean
  /** Runs when the overlay wants to open or close. Web also passes the reason; the contract promises only the state. */
  onOpenChange?: (open: boolean) => void
  children?: ReactNode
}

/** Root props of the overlays that take over the page: Dialog, Sheet, AlertDialog. */
export type ModalOverlayRootProps = OverlayRootProps & {
  /** `false` stops Escape and presses on the backdrop from closing it. Close parts always can. */
  dismissible?: boolean
}

export type OverlayTriggerProps = {
  "aria-label"?: string
  children?: ReactNode
}

export type OverlayCloseProps = {
  "aria-label"?: string
  children?: ReactNode
}

export type OverlaySlotProps = { children?: ReactNode }

/**
 * Where focus starts when the content opens. `"auto"`, the default, is the first focusable element inside (an alert
 * dialog's first Cancel), or the content itself when there is none; `"content"` is the content itself; `"none"` leaves
 * focus where it was. Hosts also take their own element reference.
 */
export type OverlayInitialFocus = "auto" | "content" | "none"

/** Content props of the overlays that take focus when they open. */
export type FocusingContentProps = OverlaySlotProps & {
  initialFocus?: OverlayInitialFocus
}

export type OverlaySide = "top" | "right" | "bottom" | "left"
export type OverlayAlign = "start" | "center" | "end"

/** Placement of an anchored overlay's content against its trigger. */
export type AnchoredContentProps = {
  side?: OverlaySide
  align?: OverlayAlign
  /** Gap from the trigger, in points. */
  sideOffset?: number
  /** Shift along the side, in points. */
  alignOffset?: number
  children?: ReactNode
}

/** Root props of the overlays that open on hover and focus: Tooltip and HoverCard. */
export type HoverOverlayRootProps = OverlayRootProps & {
  /** Milliseconds the pointer rests on the trigger before it opens. */
  delay?: number
  /** Milliseconds it stays once the pointer leaves the trigger and the content. */
  closeDelay?: number
}
