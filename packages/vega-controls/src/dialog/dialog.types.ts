import type { ReactNode } from "react"

import type { OpenStateProps, RenderTrigger } from "../overlay.types"

/** A footer button of a dialog, drawn as a shared `Button`. */
export type DialogAction = {
  label: string
  variant?: "primary" | "secondary" | "danger" | "ghost"
  disabled?: boolean
  /** Runs the action. The dialog does not close by itself: close it from here or from `onOpenChange`. */
  onPress: () => void
}

/**
 * A modal dialog over the window, centred on a scrim. Escape and a click on the scrim
 * close it unless `dismissible` is false (a dialog waiting on its action). Focus moves into it and returns to
 * what had it when it closes.
 */
export type DialogProps = OpenStateProps & {
  /** Called after the closing panel finishes leaving. */
  onExited?: () => void
  title: string
  description?: string
  /** The control that opens it; leave it out for a dialog opened from state. */
  trigger?: RenderTrigger
  /** The body between the description and the footer. */
  children?: ReactNode
  /** Footer buttons, in reading order: the cancel first, the action last. */
  actions?: readonly DialogAction[]
  /** Which action has the first focus; Return activates the focused one. Default 0, the cancel. */
  initialAction?: number
  dismissible?: boolean
  /** The corner close button drawn by default. */
  showCloseButton?: boolean
  /** Open a workflow in a compact sheet with one scrolling body. A list keeps its height through filtering. */
  compactSheet?: "list" | "content"
  /** The panel's width in points; default 384. */
  width?: number
  /** The children draw the whole panel, their own heading and Close button included, and scroll inside it. */
  bare?: boolean
}

/**
 * Asks before an action: Cancel has the first focus and closing cancels. `onConfirm`
 * either acts and closes the dialog itself, or returns the action's promise: the dialog then waits with both
 * buttons disabled, closes once it resolves to null, and otherwise shows the message it resolved to (or the
 * message of what it threw) and lets the viewer try again.
 */
export type ConfirmDialogProps = {
  onExited?: () => void
  open?: boolean
  title: string
  description: string
  cancelLabel?: string
  confirmLabel: string
  tone: "danger" | "primary"
  onConfirm: () => Promise<string | null> | void
  onClose: () => void
  /** What the action changes, between the description and the buttons. */
  children?: ReactNode
}
