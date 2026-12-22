import type { RovingDirection, RovingItem, RovingKey } from "./roving-model"

/**
 * One keyboard case every host of a component must meet. It starts with `start` focused and selected, presses `keys`
 * in order, and expects `focused` to hold focus and `selected` to be selected afterwards. Hosts run these against
 * their real component; the model's own test plays them on the model.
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
