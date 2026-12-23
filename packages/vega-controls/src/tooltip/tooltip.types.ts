import type { ReactNode } from "react"

import type { OverlaySide } from "../overlay.types"

/**
 * A short label for a control, shown once the pointer rests on it (300 ms). Plain
 * text on one line, which wraps only where the window is too narrow for it.
 */
export type TooltipProps = {
  /** Empty shows nothing, for a control that only sometimes needs a note. */
  content: string
  /** Facts in place of the words, the first of them (a date) in bold. `content` still names the note. */
  facts?: readonly string[]
  /** Escape over a passive hint can also dismiss the picker that owns it. */
  onEscape?: () => void
  side?: OverlaySide
  /** The control it describes. */
  children: ReactNode
  /** The trigger fills its parent instead of hugging the control, for a control sized by its parent (a chart's bar). */
  fill?: boolean
  /** A long note (a file's path) wraps at 320 points instead of staying on one line. */
  wrap?: boolean
  /**
   * Native: the trigger may shrink below its control's width in a row, as a breadcrumb cut short does. An inline
   * span on the web already does.
   */
  shrink?: boolean
}
