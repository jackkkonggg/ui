import type { NavigationMenuEntry } from "./navigation-menu.types"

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

/** Three triggers, the middle one disabled, then a plain link. */
export const navigationMenuEntries: readonly NavigationMenuEntry[] = [
  { value: "products", label: "Products", kind: "trigger" },
  { value: "company", label: "Company", kind: "trigger", disabled: true },
  { value: "resources", label: "Resources", kind: "trigger" },
  { label: "Pricing", kind: "link" },
]

const entries = navigationMenuEntries

/** Keyboard cases for NavigationMenu, measured on the web registry component. */
export const navigationMenuKeyCases: readonly NavigationMenuKeyCase[] = [
  {
    name: "Arrows skip a disabled trigger and stop at the ends",
    entries,
    start: "Products",
    keys: ["ArrowRight", "ArrowRight", "ArrowRight"],
    focused: "Pricing",
    changes: [],
  },
  {
    name: "Home and End go to the first and last entries",
    entries,
    start: "Resources",
    keys: ["End", "Home", "ArrowLeft"],
    focused: "Products",
    changes: [],
  },
  {
    name: "A horizontal list ignores ArrowUp",
    entries,
    start: "Products",
    keys: ["ArrowUp"],
    focused: "Products",
    changes: [],
  },
  {
    name: "Enter and Space toggle a trigger's panel",
    entries,
    start: "Products",
    keys: ["Enter", "Enter", " "],
    focused: "Products",
    changes: ["products", null, "products"],
  },
  {
    name: "Escape closes the panel and keeps focus on the trigger",
    entries,
    start: "Products",
    keys: ["Enter", "Escape"],
    focused: "Products",
    changes: ["products", null],
  },
  {
    name: "Moving to another trigger leaves the open panel open",
    entries,
    start: "Products",
    keys: ["Enter", "ArrowRight"],
    focused: "Resources",
    changes: ["products"],
  },
  {
    name: "ArrowDown opens a horizontal trigger's panel and enters it",
    entries,
    start: "Resources",
    keys: ["ArrowDown"],
    changes: ["resources"],
  },
  {
    name: "ArrowDown on a link opens nothing, and Escape with nothing open does nothing",
    entries,
    start: "Pricing",
    keys: ["ArrowDown", "Escape"],
    focused: "Pricing",
    changes: [],
  },
  {
    name: "Right-to-left swaps Left and Right",
    direction: "rtl",
    entries,
    start: "Products",
    keys: ["ArrowLeft", "ArrowRight", "ArrowRight"],
    focused: "Products",
    changes: [],
  },
  {
    name: "A vertical list steps on ArrowDown and enters on the inline end",
    orientation: "vertical",
    entries,
    start: "Products",
    keys: ["ArrowDown", "ArrowRight"],
    changes: ["resources"],
  },
]
