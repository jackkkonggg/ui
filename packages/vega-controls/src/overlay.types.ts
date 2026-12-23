import type { ReactNode } from "react"

/**
 * The props every overlay takes for its open state. Leave `open` unset for an overlay that keeps its own state
 * (`defaultOpen` is where it starts); set it, with `onOpenChange`, to control it. `onOpenChange` fires on every
 * request either way: a trigger press, Escape, a click outside, an item chosen.
 */
export type OpenStateProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

/**
 * What an overlay hands the control that opens it. `open` draws the control's expanded state (a `Button`'s
 * `expanded`). `onPress` is set where the control must open the overlay itself; an overlay whose own trigger element
 * takes the press, keyboard and focus around the control leaves it out.
 */
export type TriggerState = { open: boolean; onPress?: () => void }

/** Draws the control that opens an overlay: usually a `Button`. */
export type RenderTrigger = (state: TriggerState) => ReactNode

/** Where an anchored overlay sits against its trigger. */
export type OverlaySide = "top" | "bottom"
export type OverlayAlign = "start" | "center" | "end"

/** React Native: what covers the window's edges, in points from each. `keyboard` and `tabBar` include the safe area. */
export type OverlayInsets = Readonly<{
  top: number
  bottom: number
  left: number
  right: number
  tabBar: number
  keyboard: number
}>
