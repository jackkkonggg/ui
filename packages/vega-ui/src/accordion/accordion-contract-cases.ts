/** Keyboard cases for Accordion, measured on the web registry component with items `a`, `b` and `c`. */
import type { AccordionOptions } from "./accordion-model"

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

export const accordionKeyCases: readonly AccordionKeyCase[] = [
  {
    name: "Enter opens an item",
    value: [],
    presses: [{ item: "a", key: "Enter" }],
    expected: ["a"],
    changes: [["a"]],
    focused: "a",
  },
  {
    name: "Space closes the open item, since Vega's accordion is collapsible",
    value: ["a"],
    presses: [{ item: "a", key: " " }],
    expected: [],
    changes: [[]],
    focused: "a",
  },
  {
    name: "Opening another item closes the first when only one can be open",
    value: ["a"],
    presses: [{ item: "c", key: "Enter" }],
    expected: ["c"],
    changes: [["c"]],
    focused: "c",
  },
  {
    name: "Several items stay open with multiple",
    options: { multiple: true },
    value: [],
    presses: [
      { item: "a", key: "Enter" },
      { item: "c", key: " " },
    ],
    expected: ["a", "c"],
    changes: [["a"], ["a", "c"]],
    focused: "c",
  },
  {
    name: "Closing one of several open items keeps the rest",
    options: { multiple: true },
    value: ["a", "c"],
    presses: [{ item: "a", key: "Enter" }],
    expected: ["c"],
    changes: [["c"]],
    focused: "a",
  },
  {
    name: "Without collapsible, the open item stays open",
    options: { collapsible: false },
    value: [],
    presses: [
      { item: "a", key: "Enter" },
      { item: "a", key: "Enter" },
    ],
    expected: ["a"],
    changes: [["a"]],
    focused: "a",
  },
  {
    name: "Without collapsible, another item still takes over",
    options: { collapsible: false },
    value: ["a"],
    presses: [{ item: "c", key: "Enter" }],
    expected: ["c"],
    changes: [["c"]],
    focused: "c",
  },
  {
    name: "A disabled item keeps focus but ignores Enter and Space",
    disabled: ["b"],
    value: [],
    presses: [
      { item: "b", key: "Enter" },
      { item: "b", key: " " },
    ],
    expected: [],
    changes: [],
    focused: "b",
  },
  {
    name: "Arrows, Home and End neither move focus nor open anything",
    value: [],
    presses: [
      { item: "a", key: "ArrowDown" },
      { item: "a", key: "ArrowRight" },
      { item: "a", key: "End" },
      { item: "a", key: "Home" },
    ],
    expected: [],
    changes: [],
    focused: "a",
  },
]
