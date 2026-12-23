import type { ReactNode } from "react"

export type ChoiceTile = {
  id: string
  text: string
  startIcon?: ReactNode
  /** Its accessible name when it says more than its words. */
  label?: string
  testId?: string
  selected: boolean
  /** A value rather than words: set in the measuring face. */
  measure?: boolean
  disabled?: boolean
  /** Why it cannot be chosen now, which it says on hover. It can still take the keyboard. */
  unavailable?: string
  onPress: () => void
}

export type ChoiceTilesProps = {
  label: string
  /** With no fixed column count, the choices wrap to fit the width. `fit`: one row, each as wide as its words. */
  columns?: number | "fit"
  /** Each is on or off by itself, rather than one of the set. */
  toggles?: boolean
  options: readonly ChoiceTile[]
}
