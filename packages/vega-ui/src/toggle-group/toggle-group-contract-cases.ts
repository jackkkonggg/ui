import type { RovingKeyCase } from "../roving/roving-cases"
import type { RovingItem } from "../roving/roving-model"

/**
 * Keyboard cases every ToggleGroup host must meet, measured on the web host. See `RovingKeyCase`. `start` begins
 * pressed; moving focus never changes what is pressed, so `selected` stays `start` in every case.
 */

const three: readonly RovingItem[] = [
  { value: "bold" },
  { value: "italic" },
  { value: "underline" },
]

function focusTo(
  name: string,
  rest: Omit<RovingKeyCase, "name" | "selected" | "items"> & {
    items?: readonly RovingItem[]
  }
): RovingKeyCase {
  const { items = three, ...options } = rest
  return { name, items, selected: options.start, ...options }
}

export const toggleGroupKeyCases: readonly RovingKeyCase[] = [
  focusTo("ArrowRight focuses the next item without toggling", {
    start: "bold",
    keys: ["ArrowRight"],
    focused: "italic",
  }),
  focusTo("ArrowLeft wraps from the first item to the last", {
    start: "bold",
    keys: ["ArrowLeft"],
    focused: "underline",
  }),
  focusTo("Home focuses the first item", {
    start: "underline",
    keys: ["Home"],
    focused: "bold",
  }),
  focusTo("End focuses the last item", {
    start: "bold",
    keys: ["End"],
    focused: "underline",
  }),
  focusTo("a horizontal group ignores ArrowDown", {
    start: "bold",
    keys: ["ArrowDown"],
    focused: "bold",
  }),
  focusTo("an arrow focuses a disabled item", {
    items: [
      { value: "bold" },
      { value: "italic", disabled: true },
      { value: "underline" },
    ],
    start: "bold",
    keys: ["ArrowRight"],
    focused: "italic",
  }),
  focusTo("a vertical group moves on ArrowDown", {
    start: "bold",
    keys: ["ArrowDown"],
    orientation: "vertical",
    focused: "italic",
  }),
  focusTo("a vertical group ignores ArrowRight", {
    start: "bold",
    keys: ["ArrowRight"],
    orientation: "vertical",
    focused: "bold",
  }),
  focusTo("right-to-left: ArrowLeft focuses the next item", {
    start: "bold",
    keys: ["ArrowLeft"],
    direction: "rtl",
    focused: "italic",
  }),
  focusTo("right-to-left: ArrowRight focuses the previous item", {
    start: "italic",
    keys: ["ArrowRight"],
    direction: "rtl",
    focused: "bold",
  }),
]
