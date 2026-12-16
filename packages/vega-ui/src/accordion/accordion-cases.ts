import { accordionKey, type AccordionOptions } from "./accordion-model"

export type AccordionKeyCase = Readonly<{
  name: string
  options?: AccordionOptions
  /** Disabled item values. Items are always `a`, `b` and `c`. */
  disabled?: readonly string[]
  value: readonly string[]
  /** Each press focuses `item`'s trigger, then presses `key`. */
  presses: readonly Readonly<{ item: string; key: string }>[]
  /** Open values after the presses. */
  expected: readonly string[]
  /** Every `onValueChange` call, in order. */
  changes: readonly (readonly string[])[]
  /** Which trigger holds focus at the end: keys never move it. */
  focused: string
}>

export const accordionItems = ["a", "b", "c"] as const

/** Replays a case through the model. */
export function replayAccordionCase(c: AccordionKeyCase): {
  value: string[]
  changes: string[][]
  focused: string
} {
  let value = [...c.value]
  const changes: string[][] = []
  let focused = ""
  for (const { item, key } of c.presses) {
    focused = item
    const next = accordionKey(value, item, key, {
      ...c.options,
      disabled: c.disabled?.includes(item),
    })
    if (next === undefined) continue
    value = next
    changes.push(next)
  }
  return { value, changes, focused }
}
