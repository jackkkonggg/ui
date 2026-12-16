/**
 * NavigationMenu keys and timing, restated from web ui-sdk (`components/navigation-menu/navigation-menu-keyboard`,
 * `-focus` and `-api`), which keeps them internal. The contract cases check the keys against the real web component;
 * the delays are read from ui-sdk's source, since jsdom can't hover.
 */

/** Milliseconds ui-sdk waits on hover before opening a panel, and after the pointer leaves before closing it. */
export const navigationMenuDelays = { open: 50, close: 50 } as const

export type NavigationMenuStep = 1 | -1 | "first" | "last" | "enter"

/**
 * What `key` does on the list of top-level triggers and links. Along the list's axis the arrows step (right-to-left
 * swaps Left and Right on a horizontal list), Home and End go to the ends, and the arrow across the axis that points
 * at the panel (Down, or the inline end on a vertical list) enters it. Keys with a modifier do nothing.
 */
export function navigationListKey(
  key: string,
  orientation: "horizontal" | "vertical" = "horizontal",
  direction: "ltr" | "rtl" = "ltr"
): NavigationMenuStep | undefined {
  const inlineEnd = direction === "rtl" ? "ArrowLeft" : "ArrowRight"
  const inlineStart = direction === "rtl" ? "ArrowRight" : "ArrowLeft"
  const [next, previous, enter] =
    orientation === "vertical"
      ? ["ArrowDown", "ArrowUp", inlineEnd]
      : [inlineEnd, inlineStart, "ArrowDown"]
  if (key === next) return 1
  if (key === previous) return -1
  if (key === "Home") return "first"
  if (key === "End") return "last"
  if (key === enter) return "enter"
  return undefined
}

/** What `key` does on the links inside an open panel: Down or the inline end steps forward, Up or the inline start back. */
export function navigationPanelKey(
  key: string,
  direction: "ltr" | "rtl" = "ltr"
): Exclude<NavigationMenuStep, "enter"> | undefined {
  const rtl = direction === "rtl"
  if (key === "ArrowDown" || key === (rtl ? "ArrowLeft" : "ArrowRight"))
    return 1
  if (key === "ArrowUp" || key === (rtl ? "ArrowRight" : "ArrowLeft")) return -1
  if (key === "Home") return "first"
  if (key === "End") return "last"
  return undefined
}

/** The index a step lands on in `count` items. Steps stop at the ends; they never wrap. */
export function navigationStepIndex(
  index: number,
  step: Exclude<NavigationMenuStep, "enter">,
  count: number
) {
  if (step === "first") return 0
  if (step === "last") return count - 1
  return Math.max(0, Math.min(count - 1, index + step))
}

export type NavigationMenuEntry = {
  /** The item's value, for a trigger; links have none. */
  value?: string
  label: string
  kind: "trigger" | "link"
  disabled?: boolean
}

/**
 * The result of `key` on the top-level entry labelled `focused`, with `open` the open panel's value. Disabled triggers
 * are out of arrow-key order. Enter and Space press a trigger, toggling its panel; the entering arrow opens the
 * trigger's panel and moves into it; Escape closes the open panel and leaves focus on the trigger.
 */
export function navigationMenuKey(
  entries: readonly NavigationMenuEntry[],
  focused: string,
  open: string | null,
  key: string,
  {
    orientation = "horizontal",
    direction = "ltr",
  }: { orientation?: "horizontal" | "vertical"; direction?: "ltr" | "rtl" } = {}
): { focused: string; open: string | null; entersPanel?: boolean } {
  const reachable = entries.filter(
    (entry) => !(entry.kind === "trigger" && entry.disabled)
  )
  const current = entries.find((entry) => entry.label === focused)
  const unchanged = { focused, open }
  if (!current) return unchanged
  if (key === "Escape") return { focused, open: null }
  const trigger = current.kind === "trigger" && !current.disabled
  if (key === "Enter" || key === " ") {
    if (!trigger) return unchanged
    return {
      focused,
      open: open === current.value ? null : (current.value ?? null),
    }
  }
  const step = navigationListKey(key, orientation, direction)
  if (step === undefined) return unchanged
  if (step === "enter") {
    if (!trigger) return unchanged
    return { focused, open: current.value ?? null, entersPanel: true }
  }
  const index = reachable.indexOf(current)
  if (index === -1) return unchanged
  const target = reachable[navigationStepIndex(index, step, reachable.length)]
  return { focused: target.label, open }
}
