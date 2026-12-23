import type { RefCallback } from "react"

/** A field an app gives the keyboard to itself. */
export type FieldHandle = { focus: () => void }

export type TextFieldProps = {
  /** Hands over the field as it appears, for an app that moves the keyboard to it later. */
  handle?: RefCallback<FieldHandle>
  /** The most characters it takes. */
  maxLength?: number
  value: string
  onChange: (value: string) => void
  placeholder?: string
  testId?: string
  /** The element's id, for a label beside the field. */
  id?: string
  /**
   * `search` on the web makes it a search box, with the browser's clear button; `number` a spin button stepping
   * within `range`. Native fields are all alike.
   */
  type?: "text" | "search" | "number"
  range?: Readonly<{ min: number; max: number; step: number }>
  /** The field's accessible name. */
  label: string
  /** Takes focus as it appears, as a picker's search does when it opens. */
  autoFocus?: boolean
  /** Return or Enter in the field: React Native's `onSubmitEditing`, a DOM `keydown` of Enter. */
  onSubmit?: () => void
  /**
   * Escape in the field, on the Mac, where the field editor takes the key before the overlay holding the field can:
   * that overlay closes here. The web's overlays close on Escape themselves, so the web field leaves it to them.
   */
  onEscape?: () => void
  /** The field took the keyboard or gave it up. */
  onFocusChange?: (focused: boolean) => void
}
