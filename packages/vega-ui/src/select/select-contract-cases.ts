/**
 * Select's keyboard contract, measured on the web registry Select (`apps/v4/registry/bases/ui-sdk/ui/select.tsx`).
 * Values are lower case and labels capitalised, so a case names options by value.
 */
import type { ListOption, ListStepInput } from "../listbox/listbox-model"

export type SelectKeyCase = Readonly<{
  name: string
  fixture: string
  /** The value selected before the keys; none when absent. */
  value?: string
  /** Keys on the focused trigger, then on whatever holds focus, with pauses for typeahead timing. */
  steps: readonly ListStepInput[]
  open: boolean
  /** The highlighted option's value while open. */
  highlighted?: string
  /** The selected value after the keys. */
  selected: string | null
}>

const option = (label: string, disabled?: boolean): ListOption => ({
  value: label.toLowerCase(),
  label,
  ...(disabled ? { disabled } : {}),
})

export const selectFixtures: Record<string, readonly ListOption[]> = {
  fruit: [
    option("Apple"),
    option("Banana", true),
    option("Blueberry"),
    option("Cherry"),
  ],
  berries: [
    option("Apple"),
    option("Banana"),
    option("Blueberry"),
    option("Berry"),
    option("Zucchini", true),
  ],
  long: Array.from({ length: 15 }, (_, index) =>
    option("Item " + String.fromCharCode(97 + index))
  ),
}

const wait = (ms: number) => ({ wait: ms })

export const selectKeyCases: readonly SelectKeyCase[] = [
  // Opening
  {
    name: "ArrowDown opens on the first option when nothing is selected",
    fixture: "fruit",
    steps: ["ArrowDown"],
    open: true,
    highlighted: "apple",
    selected: null,
  },
  {
    name: "ArrowUp also opens on the first option, not the last",
    fixture: "fruit",
    steps: ["ArrowUp"],
    open: true,
    highlighted: "apple",
    selected: null,
  },
  {
    name: "ArrowDown opens on the selected option",
    fixture: "fruit",
    value: "cherry",
    steps: ["ArrowDown"],
    open: true,
    highlighted: "cherry",
    selected: "cherry",
  },
  {
    name: "ArrowUp opens on the selected option",
    fixture: "fruit",
    value: "blueberry",
    steps: ["ArrowUp"],
    open: true,
    highlighted: "blueberry",
    selected: "blueberry",
  },
  {
    name: "A disabled selected option opens on the first enabled one",
    fixture: "berries",
    value: "zucchini",
    steps: ["ArrowDown"],
    open: true,
    highlighted: "apple",
    selected: "zucchini",
  },
  {
    name: "Enter opens on the first option",
    fixture: "fruit",
    steps: ["Enter"],
    open: true,
    highlighted: "apple",
    selected: null,
  },
  {
    name: "Space opens on the first option",
    fixture: "fruit",
    steps: [" "],
    open: true,
    highlighted: "apple",
    selected: null,
  },
  {
    name: "End opens on the last option",
    fixture: "fruit",
    steps: ["End"],
    open: true,
    highlighted: "cherry",
    selected: null,
  },
  {
    name: "Home opens on the first option, even with a later one selected",
    fixture: "fruit",
    value: "cherry",
    steps: ["Home"],
    open: true,
    highlighted: "apple",
    selected: "cherry",
  },
  // Moving
  {
    name: "ArrowDown skips a disabled option",
    fixture: "fruit",
    steps: ["ArrowDown", "ArrowDown"],
    open: true,
    highlighted: "blueberry",
    selected: null,
  },
  {
    name: "ArrowDown wraps from the last option to the first",
    fixture: "fruit",
    steps: ["ArrowDown", "ArrowDown", "ArrowDown", "ArrowDown"],
    open: true,
    highlighted: "apple",
    selected: null,
  },
  {
    name: "ArrowUp wraps from the first option to the last",
    fixture: "fruit",
    steps: ["ArrowUp", "ArrowUp"],
    open: true,
    highlighted: "cherry",
    selected: null,
  },
  {
    name: "End skips a disabled last option",
    fixture: "berries",
    steps: ["ArrowDown", "End"],
    open: true,
    highlighted: "berry",
    selected: null,
  },
  {
    name: "End then Home",
    fixture: "fruit",
    steps: ["ArrowDown", "End", "Home"],
    open: true,
    highlighted: "apple",
    selected: null,
  },
  {
    name: "PageDown jumps to the last option",
    fixture: "long",
    steps: ["ArrowDown", "PageDown"],
    open: true,
    highlighted: "item o",
    selected: null,
  },
  {
    name: "PageUp jumps to the first option",
    fixture: "long",
    steps: ["ArrowDown", "PageDown", "PageUp"],
    open: true,
    highlighted: "item a",
    selected: null,
  },
  // Choosing and closing
  {
    name: "Enter chooses the highlighted option and closes",
    fixture: "fruit",
    steps: ["ArrowDown", "ArrowDown", "Enter"],
    open: false,
    selected: "blueberry",
  },
  {
    name: "Space chooses the highlighted option and closes",
    fixture: "fruit",
    steps: ["ArrowDown", "ArrowDown", " "],
    open: false,
    selected: "blueberry",
  },
  {
    name: "Escape closes without changing the value",
    fixture: "fruit",
    value: "cherry",
    steps: ["ArrowDown", "ArrowDown", "Escape"],
    open: false,
    selected: "cherry",
  },
  {
    name: "Tab closes without changing the value",
    fixture: "fruit",
    steps: ["ArrowDown", "Tab"],
    open: false,
    selected: null,
  },
  // Typeahead on the closed trigger
  {
    name: "Typing on the closed trigger picks a match without opening",
    fixture: "fruit",
    steps: ["b"],
    open: false,
    selected: "blueberry",
  },
  {
    name: "Repeating a letter on the closed trigger cycles through its matches",
    fixture: "berries",
    steps: ["b", "b", "b", "b"],
    open: false,
    selected: "banana",
  },
  {
    name: "Letters typed together on the closed trigger match as one word",
    fixture: "berries",
    steps: ["b", "l"],
    open: false,
    selected: "blueberry",
  },
  {
    name: "A query still running after 450 ms keeps growing",
    fixture: "berries",
    steps: ["b", wait(450), "l"],
    open: false,
    selected: "blueberry",
  },
  {
    name: "The query clears 500 ms after the last letter",
    fixture: "berries",
    steps: ["b", wait(600), "l"],
    open: false,
    selected: "banana",
  },
  {
    name: "A letter without a match keeps the value",
    fixture: "berries",
    value: "banana",
    steps: ["q"],
    open: false,
    selected: "banana",
  },
  {
    name: "Typeahead never picks a disabled option",
    fixture: "berries",
    steps: ["z"],
    open: false,
    selected: null,
  },
  {
    name: "Space during a running query does not open the list",
    fixture: "berries",
    steps: ["b", " "],
    open: false,
    selected: "banana",
  },
  // Typeahead in the open list
  {
    name: "Typing in the open list highlights a match",
    fixture: "fruit",
    steps: ["ArrowDown", "c"],
    open: true,
    highlighted: "cherry",
    selected: null,
  },
  {
    name: "Repeating a letter in the open list cycles through its matches",
    fixture: "berries",
    steps: ["ArrowDown", "b", "b", "b", "b"],
    open: true,
    highlighted: "banana",
    selected: null,
  },
  {
    name: "Typeahead in the open list skips a disabled option",
    fixture: "berries",
    steps: ["ArrowDown", "z"],
    open: true,
    highlighted: "apple",
    selected: null,
  },
  {
    name: "Space after a letter chooses when the query with a space has no match",
    fixture: "fruit",
    steps: ["ArrowDown", "b", " "],
    open: false,
    selected: "blueberry",
  },
]
