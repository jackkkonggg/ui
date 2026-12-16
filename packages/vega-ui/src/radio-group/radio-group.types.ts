import type { ReactNode } from "react"

/**
 * RadioGroup's contract. Web (`apps/v4/registry/bases/ui-sdk/ui/radio-group.tsx`) uses these compound parts. Each
 * `RadioGroupItem` is only the radio; its label composes around it in a `Field`. Hosts accept at least these props with
 * these meanings and may add platform props, but never rename or reinterpret them.
 */
export type RadioGroupProps = {
  /** The picked radio's value. `null` picks none. */
  value?: string | null
  defaultValue?: string | null
  /** Runs when the user picks a radio, by pointer, its label, or the arrows. */
  onValueChange?: (value: string | null) => void
  disabled?: boolean
  "aria-label"?: string
  children?: ReactNode
}

export type RadioGroupItemProps = {
  value: string
  /** Disabled radios are skipped by the arrows and can't be picked. */
  disabled?: boolean
  /** Links the radio to a `FieldLabel` or `Label` whose `htmlFor` matches. */
  id?: string
  "aria-label"?: string
  "aria-invalid"?: boolean
}
