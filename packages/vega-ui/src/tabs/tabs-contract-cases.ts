import { movedCase, type RovingKeyCase } from "../roving/roving-cases"
import type { RovingItem } from "../roving/roving-model"

/** Keyboard cases every Tabs host must meet, measured on the web host. See `RovingKeyCase`. */

const three: readonly RovingItem[] = [
  { value: "overview" },
  { value: "analytics" },
  { value: "reports" },
]

const middleDisabled: readonly RovingItem[] = [
  { value: "home" },
  { value: "settings", disabled: true },
  { value: "help" },
]

function moved(
  name: string,
  {
    items = three,
    ...rest
  }: Omit<Parameters<typeof movedCase>[1], "items"> & {
    items?: readonly RovingItem[]
  }
): RovingKeyCase {
  return movedCase(name, { items, ...rest })
}

export const tabsKeyCases: readonly RovingKeyCase[] = [
  moved("ArrowRight selects the next tab", {
    start: "overview",
    keys: ["ArrowRight"],
    to: "analytics",
  }),
  moved("ArrowLeft selects the previous tab", {
    start: "analytics",
    keys: ["ArrowLeft"],
    to: "overview",
  }),
  moved("ArrowRight wraps from the last tab to the first", {
    start: "reports",
    keys: ["ArrowRight"],
    to: "overview",
  }),
  moved("ArrowLeft wraps from the first tab to the last", {
    start: "overview",
    keys: ["ArrowLeft"],
    to: "reports",
  }),
  moved("Home selects the first tab", {
    start: "reports",
    keys: ["Home"],
    to: "overview",
  }),
  moved("End selects the last tab", {
    start: "overview",
    keys: ["End"],
    to: "reports",
  }),
  {
    name: "an arrow focuses a disabled tab without selecting it",
    items: middleDisabled,
    start: "home",
    keys: ["ArrowRight"],
    focused: "settings",
    selected: "home",
  },
  moved("a second arrow moves past a disabled tab and selects", {
    items: middleDisabled,
    start: "home",
    keys: ["ArrowRight", "ArrowRight"],
    to: "help",
  }),
  {
    name: "Home focuses a disabled first tab without selecting it",
    items: [
      { value: "home", disabled: true },
      { value: "help" },
      { value: "about" },
    ],
    start: "about",
    keys: ["Home"],
    focused: "home",
    selected: "about",
  },
  moved("a horizontal list ignores ArrowDown", {
    start: "overview",
    keys: ["ArrowDown"],
    to: "overview",
  }),
  moved("a vertical list moves on ArrowDown", {
    start: "overview",
    keys: ["ArrowDown"],
    orientation: "vertical",
    to: "analytics",
  }),
  moved("a vertical list moves back on ArrowUp", {
    start: "analytics",
    keys: ["ArrowUp"],
    orientation: "vertical",
    to: "overview",
  }),
  moved("a vertical list ignores ArrowRight", {
    start: "overview",
    keys: ["ArrowRight"],
    orientation: "vertical",
    to: "overview",
  }),
  moved("right-to-left: ArrowLeft selects the next tab", {
    start: "overview",
    keys: ["ArrowLeft"],
    direction: "rtl",
    to: "analytics",
  }),
  moved("right-to-left: ArrowRight selects the previous tab", {
    start: "analytics",
    keys: ["ArrowRight"],
    direction: "rtl",
    to: "overview",
  }),
]
