import {
  navigationMenuKey,
  type NavigationMenuEntry,
} from "./navigation-menu-model"

export type NavigationMenuKeyCase = Readonly<{
  name: string
  orientation?: "horizontal" | "vertical"
  direction?: "ltr" | "rtl"
  entries: readonly NavigationMenuEntry[]
  /** The top-level entry that has focus first. */
  start: string
  keys: readonly string[]
  /**
   * The top-level entry with focus at the end. Left out when the last key moves focus into a panel, which jsdom can't
   * show: ui-sdk focuses the panel's first link once the panel lays out.
   */
  focused?: string
  /** Every `onValueChange` call, in order. */
  changes: readonly (string | null)[]
}>

/** Replays a case through the model. */
export function replayNavigationMenuCase(c: NavigationMenuKeyCase): {
  focused?: string
  changes: (string | null)[]
} {
  let focused = c.start
  let open: string | null = null
  let inPanel = false
  const changes: (string | null)[] = []
  for (const key of c.keys) {
    const next = navigationMenuKey(c.entries, focused, open, key, {
      orientation: c.orientation,
      direction: c.direction,
    })
    if (next.open !== open) changes.push(next.open)
    focused = next.focused
    open = next.open
    inPanel = !!next.entersPanel
  }
  return inPanel ? { changes } : { focused, changes }
}
