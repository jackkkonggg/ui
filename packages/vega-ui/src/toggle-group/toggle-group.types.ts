import type { ReactNode } from "react"

import type { ToggleSize, ToggleVariant } from "../toggle/toggle.types"

/**
 * ToggleGroup's contract. Web (`apps/v4/registry/bases/ui-sdk/ui/toggle-group.tsx`) uses these compound parts. Hosts
 * accept at least these props with these meanings and may add platform props, but never rename or reinterpret them.
 */
export type ToggleGroupProps = {
  /** The pressed items' values. A single-selection group holds at most one. */
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  /** Let several items be pressed at once. @defaultValue false */
  multiple?: boolean
  disabled?: boolean
  orientation?: "horizontal" | "vertical"
  /** The gap between items in spacing units; 0 joins them into one control. @defaultValue 2 */
  spacing?: number
  variant?: ToggleVariant
  size?: ToggleSize
  "aria-label"?: string
  children?: ReactNode
}

export type ToggleGroupItemProps = {
  value: string
  disabled?: boolean
  "aria-label"?: string
  children?: ReactNode
}
