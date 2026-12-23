import type { ReactNode } from "react"

/**
 * Two looks. Underlined names over a rule:
 * - `section`: along a page.
 * - `panel`: at the head of a panel, closer together and starting where the panel's content does.
 *
 * Names on a plate:
 * - `segments`: equal shares of the width.
 * - `strip`: each as wide as its name, in a row that scrolls.
 * - `rail`: a column beside what they show.
 */
export type TabBarVariant = "section" | "panel" | "segments" | "strip" | "rail"

export type TabItem = Readonly<{
  value: string
  label: ReactNode
  testId?: string
  /** False when the panel it opens takes the keyboard itself, such as a search field. */
  focusOnPress?: boolean
}>

export type TabBarProps = {
  /** The bar's accessible name. */
  label?: string
  testId?: string
  variant: TabBarVariant
  value: string
  items: readonly TabItem[]
  onValueChange: (value: string) => void
}

export type RouteTab = Readonly<{
  href: string
  label: string
  current: boolean
  testId?: string
  /** The tab's accessible name when it says more than its label. */
  accessibleLabel?: string
  /**
   * A count after the label, in the gap to the next tab, so it comes and goes without moving a tab. A phone's gap is
   * too small for it, so there it takes its own room.
   */
  badge?: ReactNode
}>

/** Tabs whose panels are pages. The arrows only move focus; Return or a press opens the page. */
export type RouteTabsProps = {
  label: string
  testId?: string
  items: readonly RouteTab[]
  /** A filter beside the page's own tabs, which have the rule under them on a phone. */
  filter?: boolean
  /** The address whose bar this one replaced, where each page draws its own: the line sets off from there. */
  previous?: string
}
