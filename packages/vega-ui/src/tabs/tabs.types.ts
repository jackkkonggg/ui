import type { ReactNode } from "react"

/**
 * The Tabs contract: the registry's tabs (`apps/v4/registry/bases/ui-sdk/ui/tabs.tsx`) accept at least these props
 * with these meanings. A host may add its own props (`className`) but never renames or reinterprets these.
 */

export type TabsOrientation = "horizontal" | "vertical"

export type TabsVariant = "default" | "line"

export type TabsProps = {
  /** The selected tab. Without `value` or `defaultValue`, no tab is selected and no panel shows. */
  value?: string
  defaultValue?: string
  /**
   * Called with the tab the person selected. ui-sdk types its callback as `string | null`, but only its imperative
   * `select(null)` emits null and no host calls it, so the contract promises a string.
   */
  onValueChange?: (value: string) => void
  orientation?: TabsOrientation
  children?: ReactNode
}

export type TabsListProps = {
  variant?: TabsVariant
  "aria-label"?: string
  children?: ReactNode
}

export type TabsTriggerProps = {
  value: string
  disabled?: boolean
  /** The tab's accessible name when its content has no text, such as an icon-only tab. */
  "aria-label"?: string
  children?: ReactNode
}

export type TabsContentProps = {
  value: string
  children?: ReactNode
}
