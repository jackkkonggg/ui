/**
 * Select's contract. Web (`apps/v4/registry/bases/ui-sdk/ui/select.tsx`) uses these compound parts. Hosts accept at
 * least these props with these meanings and may add platform props, but never rename or reinterpret them.
 */
import type { ReactNode } from "react"

export type SelectRootProps = {
  /** The selected value. `null` selects nothing. */
  value?: string | null
  defaultValue?: string | null
  /** Runs when the user picks an option, from the list or by typing on the closed trigger. */
  onValueChange?: (value: string | null) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  disabled?: boolean
  children?: ReactNode
}

export type SelectTriggerProps = {
  size?: "sm" | "default"
  disabled?: boolean
  "aria-label"?: string
  children?: ReactNode
}

export type SelectValueProps = {
  /** What the trigger shows when nothing is selected. */
  placeholder?: string
}

export type SelectContentProps = {
  side?: "top" | "bottom" | "left" | "right"
  align?: "start" | "center" | "end"
  /** Place the list so the selected option sits over the trigger, as a macOS pop-up button does. */
  alignItemWithTrigger?: boolean
  children?: ReactNode
}

export type SelectItemProps = {
  value: string
  /** Disabled options are skipped by the arrows, Home, End and typeahead, and can't be chosen. */
  disabled?: boolean
  /** The text the trigger shows and typeahead matches, when the children aren't plain text. */
  label?: string
  children?: ReactNode
}

export type SelectGroupProps = { children?: ReactNode }
export type SelectLabelProps = { children?: ReactNode }
export type SelectSeparatorProps = Record<never, never>
