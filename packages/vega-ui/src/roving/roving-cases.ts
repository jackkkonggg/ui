import {
  rovingFocusForKey,
  selectionAfterFocus,
  type RovingDirection,
  type RovingItem,
  type RovingKey,
  type RovingOptions,
} from "./roving-model"

/**
 * One keyboard case every host of a component must meet. It starts with `start` focused and selected, presses `keys`
 * in order, and expects `focused` to hold focus and `selected` to be selected afterwards. Hosts run these against
 * their real component; the model runs them through `replayCase`.
 */
export type RovingKeyCase = Readonly<{
  name: string
  items: readonly RovingItem[]
  start: string
  keys: readonly RovingKey[]
  orientation?: "horizontal" | "vertical"
  direction?: RovingDirection
  focused: string
  selected: string
}>

/** A component's keyboard behaviour: its roving options and whether selection follows focus. */
export type RovingBehaviour = Readonly<{
  options: (
    orientation: RovingKeyCase["orientation"],
    direction: RovingDirection | undefined
  ) => RovingOptions
  selectionFollowsFocus: boolean
}>

export function replayCase(
  c: RovingKeyCase,
  { options, selectionFollowsFocus }: RovingBehaviour
): { focused: string; selected: string } {
  let focused = c.start
  let selected = c.start
  for (const key of c.keys) {
    const next = rovingFocusForKey(
      c.items,
      focused,
      key,
      options(c.orientation, c.direction)
    )
    if (next === undefined) continue
    focused = next
    if (selectionFollowsFocus)
      selected = selectionAfterFocus(c.items, focused, selected) ?? selected
  }
  return { focused, selected }
}

/** A case where focus and selection end on the same item. */
export function movedCase(
  name: string,
  {
    to,
    ...rest
  }: Omit<RovingKeyCase, "name" | "focused" | "selected"> & { to: string }
): RovingKeyCase {
  return { name, focused: to, selected: to, ...rest }
}
