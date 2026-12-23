import type { OpenStateProps, OverlayAlign } from "../overlay.types"

/** One choice of a `Select`. */
export type SelectOption = {
  value: string
  label: string
  /** A faint line under the label. */
  detail?: string
  /** The option's facts, divided by hairlines under its label; in place of `detail`. */
  facts?: readonly string[]
  /** A muted value at the trigger's end while this option is chosen, such as a count. */
  triggerDetail?: string
  /** A longer note on the option: an info mark beside its label shows it on hover. */
  description?: string
  disabled?: boolean
}

/** A trigger showing the chosen option's label, and a list below it with the chosen one marked. */
export type SelectProps = Omit<OpenStateProps, "defaultOpen"> & {
  /** Names the control. */
  label: string
  options: readonly SelectOption[]
  value: string
  onValueChange: (value: string) => void
  disabled?: boolean
  align?: OverlayAlign
  /** In a row of 40-point controls, such as a search field or filters: as high as they are, in their type. */
  compact?: boolean
  /** The trigger fills its container's width. */
  fullWidth?: boolean
  testId?: string
  /**
   * Web: readies an option before it is chosen: the chosen option's neighbours when the list opens, and an option under
   * the pointer or focus.
   */
  onWarm?: (value: string) => void
}
