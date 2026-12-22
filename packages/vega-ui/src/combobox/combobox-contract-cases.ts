/**
 * Combobox's keyboard and filtering contract, measured on the web registry Combobox
 * (`apps/v4/registry/bases/ui-sdk/ui/combobox.tsx`). Options use their label as their value, as a list of strings
 * does on web.
 */
import type { ListOption, ListStepInput } from "../listbox/listbox-model"
import type { ComboboxFilter } from "./combobox-model"

export type ComboboxKeyCase = Readonly<{
  name: string
  fixture: string
  /** The value selected before the steps; none when absent. */
  value?: string
  autoHighlight?: boolean
  filter?: ComboboxFilter
  /** Keys and typed text in the focused field. Typed text is added to what the field already holds. */
  steps: readonly ListStepInput[]
  open: boolean
  highlighted?: string
  selected: string | null
  /** The field's text after the steps. */
  query: string
  /** The values the open list shows, in order. Checked only when given. */
  shown?: readonly string[]
}>

const option = (label: string, disabled?: boolean): ListOption => ({
  value: label,
  label,
  ...(disabled ? { disabled } : {}),
})

const fruit = ["Apple", "Banana", "Blueberry", "Cherry", "Grape"]

export const comboboxFixtures: Record<string, readonly ListOption[]> = {
  fruit: fruit.map((label) => option(label, label === "Banana")),
  long: Array.from({ length: 15 }, (_, index) =>
    option("Item " + String.fromCharCode(97 + index))
  ),
}

const type = (text: string) => ({ type: text })

export const comboboxKeyCases: readonly ComboboxKeyCase[] = [
  // Opening and moving
  {
    name: "ArrowDown opens on the first option",
    fixture: "fruit",
    steps: ["ArrowDown"],
    open: true,
    highlighted: "Apple",
    selected: null,
    query: "",
    shown: fruit,
  },
  {
    name: "ArrowUp opens on the last option",
    fixture: "fruit",
    steps: ["ArrowUp"],
    open: true,
    highlighted: "Grape",
    selected: null,
    query: "",
  },
  {
    name: "ArrowDown skips a disabled option",
    fixture: "fruit",
    steps: ["ArrowDown", "ArrowDown"],
    open: true,
    highlighted: "Blueberry",
    selected: null,
    query: "",
  },
  {
    name: "ArrowDown wraps from the last option to the first",
    fixture: "fruit",
    steps: ["ArrowDown", "ArrowDown", "ArrowDown", "ArrowDown", "ArrowDown"],
    open: true,
    highlighted: "Apple",
    selected: null,
    query: "",
  },
  {
    name: "ArrowUp moves back from the last option",
    fixture: "fruit",
    steps: ["ArrowUp", "ArrowUp"],
    open: true,
    highlighted: "Cherry",
    selected: null,
    query: "",
  },
  {
    name: "With a value, ArrowDown opens on the first option and shows every option",
    fixture: "fruit",
    value: "Cherry",
    steps: ["ArrowDown"],
    open: true,
    highlighted: "Apple",
    selected: "Cherry",
    query: "Cherry",
    shown: fruit,
  },
  {
    name: "Home and End stay with the text caret",
    fixture: "fruit",
    steps: ["ArrowDown", "End", "Home"],
    open: true,
    highlighted: "Apple",
    selected: null,
    query: "",
  },
  {
    name: "PageDown moves ten options",
    fixture: "long",
    steps: ["ArrowDown", "PageDown"],
    open: true,
    highlighted: "Item k",
    selected: null,
    query: "",
  },
  {
    name: "PageDown stops at the last option",
    fixture: "long",
    steps: ["ArrowDown", "PageDown", "PageDown"],
    open: true,
    highlighted: "Item o",
    selected: null,
    query: "",
  },
  {
    name: "PageUp moves ten options back",
    fixture: "long",
    steps: ["ArrowDown", "PageDown", "PageDown", "PageUp"],
    open: true,
    highlighted: "Item e",
    selected: null,
    query: "",
  },
  // Filtering
  {
    name: "Typing opens the list, filters it and leaves nothing highlighted",
    fixture: "fruit",
    steps: [type("b")],
    open: true,
    selected: null,
    query: "b",
    shown: ["Banana", "Blueberry"],
  },
  {
    name: "The filter matches inside a label",
    fixture: "fruit",
    steps: [type("rr")],
    open: true,
    selected: null,
    query: "rr",
    shown: ["Blueberry", "Cherry"],
  },
  {
    name: "The filter ignores case",
    fixture: "fruit",
    steps: [type("APP")],
    open: true,
    selected: null,
    query: "APP",
    shown: ["Apple"],
  },
  {
    name: "The filter ignores accents",
    fixture: "fruit",
    steps: [type("é")],
    open: true,
    selected: null,
    query: "é",
    shown: ["Apple", "Blueberry", "Cherry", "Grape"],
  },
  {
    name: "A startsWith filter matches only the start of a label",
    fixture: "fruit",
    filter: "startsWith",
    steps: [type("b")],
    open: true,
    selected: null,
    query: "b",
    shown: ["Banana", "Blueberry"],
  },
  {
    name: "A startsWith filter rejects a match inside a label",
    fixture: "fruit",
    filter: "startsWith",
    steps: [type("rr")],
    open: true,
    selected: null,
    query: "rr",
    shown: [],
  },
  {
    name: "autoHighlight highlights the first enabled match while typing",
    fixture: "fruit",
    autoHighlight: true,
    steps: [type("b")],
    open: true,
    highlighted: "Blueberry",
    selected: null,
    query: "b",
  },
  {
    name: "ArrowDown after typing highlights the first enabled match",
    fixture: "fruit",
    steps: [type("b"), "ArrowDown"],
    open: true,
    highlighted: "Blueberry",
    selected: null,
    query: "b",
  },
  {
    name: "ArrowUp after typing highlights the last match",
    fixture: "fruit",
    steps: [type("b"), "ArrowUp"],
    open: true,
    highlighted: "Blueberry",
    selected: null,
    query: "b",
  },
  {
    name: "Text without a match shows an empty list",
    fixture: "fruit",
    steps: [type("zz"), "ArrowDown", "Enter"],
    open: true,
    selected: null,
    query: "zz",
    shown: [],
  },
  // Choosing
  {
    name: "Enter chooses the highlighted option and fills the field with its label",
    fixture: "fruit",
    steps: [type("b"), "ArrowDown", "Enter"],
    open: false,
    selected: "Blueberry",
    query: "Blueberry",
  },
  {
    name: "Enter without a highlight does nothing for partial text",
    fixture: "fruit",
    steps: [type("ch"), "Enter"],
    open: true,
    selected: null,
    query: "ch",
  },
  {
    name: "Enter chooses the option whose label equals the text, ignoring case",
    fixture: "fruit",
    steps: [type("cherry"), "Enter"],
    open: false,
    selected: "Cherry",
    query: "Cherry",
  },
  {
    name: "Enter never chooses a disabled option by its label",
    fixture: "fruit",
    steps: [type("banana"), "Enter"],
    open: true,
    selected: null,
    query: "banana",
  },
  {
    name: "After choosing, ArrowDown reopens on the whole list",
    fixture: "fruit",
    steps: [type("b"), "ArrowDown", "Enter", "ArrowDown"],
    open: true,
    highlighted: "Apple",
    selected: "Blueberry",
    query: "Blueberry",
    shown: fruit,
  },
  // Closing
  {
    name: "Escape closes and clears the text when nothing is selected",
    fixture: "fruit",
    steps: [type("b"), "Escape"],
    open: false,
    selected: null,
    query: "",
  },
  {
    name: "Escape closes and puts back the selected option's label",
    fixture: "fruit",
    value: "Cherry",
    steps: [type("x"), "Escape"],
    open: false,
    selected: "Cherry",
    query: "Cherry",
  },
  {
    name: "Escape on a closed field changes nothing",
    fixture: "fruit",
    value: "Cherry",
    steps: ["Escape"],
    open: false,
    selected: "Cherry",
    query: "Cherry",
  },
  {
    name: "Tab closes and puts back the selected option's label",
    fixture: "fruit",
    value: "Cherry",
    steps: [type("x"), "Tab"],
    open: false,
    selected: "Cherry",
    query: "Cherry",
  },
]
