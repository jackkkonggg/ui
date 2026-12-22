/**
 * Roving focus for a set of items that share one tab stop (tabs, radio groups, toggle groups). It restates the
 * keyboard rules ui-sdk keeps internal (`foundation/focus/collection.js`, `roving-focus.js`); each component's
 * contract cases check the result against the real web component.
 */

export type RovingItem = Readonly<{ value: string; disabled?: boolean }>

export type RovingDirection = "ltr" | "rtl"

/** `both` takes all four arrows whatever the layout, as radio groups do. */
export type RovingAxis = "horizontal" | "vertical" | "both"

export type RovingOptions = Readonly<{
  axis: RovingAxis
  direction?: RovingDirection
  /** Disabled items take focus and stay discoverable (tabs, toggle groups), or are skipped (radio groups). */
  disabledFocusable: boolean
  /** Home and End jump to the first and last item. */
  homeEnd: boolean
}>

export const rovingKeys = [
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "Home",
  "End",
] as const

export type RovingKey = (typeof rovingKeys)[number]

/** The keys a set handles. Other keys stay with the page, so a horizontal list leaves ArrowDown to its scroller. */
export function rovingKeysFor({
  axis,
  homeEnd,
}: Pick<RovingOptions, "axis" | "homeEnd">): readonly RovingKey[] {
  const arrows: readonly RovingKey[] =
    axis === "vertical"
      ? ["ArrowUp", "ArrowDown"]
      : axis === "horizontal"
        ? ["ArrowLeft", "ArrowRight"]
        : ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"]
  return homeEnd ? [...arrows, "Home", "End"] : arrows
}

/** The item holding the tab stop: the selected one, or the first enabled item when the selection is unusable. */
export function rovingStop(
  items: readonly RovingItem[],
  value: string | undefined
): string | undefined {
  const enabled = items.filter((item) => !item.disabled)
  return enabled.some((item) => item.value === value)
    ? value
    : enabled[0]?.value
}

/**
 * The item a key moves focus to, wrapping at the ends. In right-to-left layouts the horizontal arrows follow reading
 * order. Returns `undefined` when the key does nothing.
 */
export function rovingFocusForKey(
  items: readonly RovingItem[],
  focused: string | undefined,
  key: string,
  { axis, direction = "ltr", disabledFocusable, homeEnd }: RovingOptions
): string | undefined {
  const stops = disabledFocusable
    ? items
    : items.filter((item) => !item.disabled)
  if (!stops.length) return undefined
  if (homeEnd && key === "Home") return stops[0]?.value
  if (homeEnd && key === "End") return stops[stops.length - 1]?.value
  const step = stepFor(key, axis, direction)
  if (step === 0) return undefined
  const index = stops.findIndex((item) => item.value === focused)
  if (index === -1) return stops[step > 0 ? 0 : stops.length - 1]?.value
  return stops[(index + step + stops.length) % stops.length]?.value
}

/** Where selection follows focus, it moves onto enabled items only; focusing a disabled item keeps the selection. */
export function selectionAfterFocus(
  items: readonly RovingItem[],
  focused: string,
  selected: string | undefined
): string | undefined {
  const item = items.find((candidate) => candidate.value === focused)
  return item && !item.disabled ? focused : selected
}

function stepFor(
  key: string,
  axis: RovingAxis,
  direction: RovingDirection
): -1 | 0 | 1 {
  const forward = direction === "rtl" ? "ArrowLeft" : "ArrowRight"
  const backward = direction === "rtl" ? "ArrowRight" : "ArrowLeft"
  const horizontal = key === forward ? 1 : key === backward ? -1 : 0
  const vertical = key === "ArrowDown" ? 1 : key === "ArrowUp" ? -1 : 0
  if (axis === "horizontal") return horizontal
  if (axis === "vertical") return vertical
  return horizontal || vertical
}

/** A component's keyboard behaviour: its roving options and whether selection follows focus. */
export type RovingBehaviour = Readonly<{
  options: (
    orientation: "horizontal" | "vertical" | undefined,
    direction: RovingDirection | undefined
  ) => RovingOptions
  selectionFollowsFocus: boolean
}>
