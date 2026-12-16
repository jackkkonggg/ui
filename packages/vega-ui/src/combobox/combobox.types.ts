/**
 * Combobox's contract for a single value. Web (`apps/v4/registry/bases/ui-sdk/ui/combobox.tsx`) uses these compound
 * parts. Hosts accept at least these props with these meanings and may add platform props, but never rename or
 * reinterpret them. Multiple selection with chips is outside the contract for now.
 */
import type { ReactNode } from "react"

import type { ComboboxFilter } from "./combobox-model"

export type ComboboxRootProps = {
  /** The selected value. `null` selects nothing. */
  value?: string | null
  defaultValue?: string | null
  /** Runs when the user chooses an option, or clears the field with the clear button. */
  onValueChange?: (value: string | null) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** The options to filter, when the list renders them through a function child. */
  items?: string[]
  /** How typed text matches a label, ignoring case and accents. @defaultValue "contains" */
  filter?: ComboboxFilter
  /** Highlight the first enabled match whenever the text changes. @defaultValue false */
  autoHighlight?: boolean
  disabled?: boolean
  children?: ReactNode
}

export type ComboboxInputProps = {
  placeholder?: string
  disabled?: boolean
  /** Show the button that opens and closes the list. @defaultValue true */
  showTrigger?: boolean
  /** Show the button that clears the value. @defaultValue false */
  showClear?: boolean
  "aria-label"?: string
}

export type ComboboxContentProps = {
  side?: "top" | "bottom" | "left" | "right"
  align?: "start" | "center" | "end"
  children?: ReactNode
}

export type ComboboxItemProps = {
  value: string
  /** Disabled options show but are skipped by the arrows and never chosen, even by typing their exact label. */
  disabled?: boolean
  children?: ReactNode
}

export type ComboboxListProps = { children?: ReactNode }
export type ComboboxEmptyProps = { children?: ReactNode }
export type ComboboxGroupProps = { children?: ReactNode }
export type ComboboxLabelProps = { children?: ReactNode }
export type ComboboxSeparatorProps = Record<never, never>
