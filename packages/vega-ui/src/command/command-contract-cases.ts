import type { ListStepInput } from "../listbox/listbox-model"
/**
 * Command's keyboard and filtering contract, measured on the web registry Command
 * (`apps/v4/registry/bases/ui-sdk/ui/command.tsx`) with written items. Options use their label as their value.
 */
import type { CommandOption } from "./command-model"

export type CommandKeyCase = Readonly<{
  name: string
  fixture: string
  /** Keys and typed text in the focused search field. Typed text is added to the current search. */
  steps: readonly ListStepInput[]
  highlighted: string | undefined
  query: string
  /** The values shown, in order. Checked only when given. */
  shown?: readonly string[]
  /** Group headings still shown. Checked only when given. */
  groups?: readonly string[]
  /** Options Enter ran, in order. */
  ran?: readonly string[]
}>

const option = (
  label: string,
  group: string,
  disabled?: boolean
): CommandOption => ({
  value: label,
  label,
  group,
  ...(disabled ? { disabled } : {}),
})

const all = [
  "Calendar",
  "Search Emoji",
  "Calculator",
  "Profile",
  "Billing",
  "Settings",
]

export const commandFixtures: Record<string, readonly CommandOption[]> = {
  palette: [
    option("Calendar", "Suggestions"),
    option("Search Emoji", "Suggestions", true),
    option("Calculator", "Suggestions"),
    option("Profile", "Settings"),
    option("Billing", "Settings"),
    option("Settings", "Settings"),
  ],
}

const type = (text: string) => ({ type: text })

export const commandKeyCases: readonly CommandKeyCase[] = [
  {
    name: "The first enabled option starts highlighted",
    fixture: "palette",
    steps: [],
    highlighted: "Calendar",
    query: "",
    shown: all,
    groups: ["Suggestions", "Settings"],
  },
  // Moving
  {
    name: "ArrowDown skips a disabled option",
    fixture: "palette",
    steps: ["ArrowDown"],
    highlighted: "Calculator",
    query: "",
  },
  {
    name: "ArrowDown crosses into the next group",
    fixture: "palette",
    steps: ["ArrowDown", "ArrowDown"],
    highlighted: "Profile",
    query: "",
  },
  {
    name: "ArrowDown wraps from the last option to the first",
    fixture: "palette",
    steps: ["ArrowDown", "ArrowDown", "ArrowDown", "ArrowDown", "ArrowDown"],
    highlighted: "Calendar",
    query: "",
  },
  {
    name: "ArrowUp wraps from the first option to the last",
    fixture: "palette",
    steps: ["ArrowUp"],
    highlighted: "Settings",
    query: "",
  },
  {
    name: "Home and End stay with the text caret",
    fixture: "palette",
    steps: ["ArrowDown", "End", "Home"],
    highlighted: "Calculator",
    query: "",
  },
  {
    name: "PageDown stops at the last option",
    fixture: "palette",
    steps: ["PageDown"],
    highlighted: "Settings",
    query: "",
  },
  {
    name: "PageUp stops at the first option",
    fixture: "palette",
    steps: ["PageDown", "PageUp"],
    highlighted: "Calendar",
    query: "",
  },
  // Running
  {
    name: "Enter runs the highlighted option",
    fixture: "palette",
    steps: ["ArrowDown", "Enter"],
    highlighted: "Calculator",
    query: "",
    ran: ["Calculator"],
  },
  // Filtering
  {
    name: "Typing filters and highlights the first enabled match",
    fixture: "palette",
    steps: [type("s")],
    highlighted: "Settings",
    query: "s",
    shown: ["Search Emoji", "Settings"],
  },
  {
    name: "A group without matches loses its heading",
    fixture: "palette",
    steps: [type("set")],
    highlighted: "Settings",
    query: "set",
    shown: ["Settings"],
    groups: ["Settings"],
  },
  {
    name: "The search matches letters in order, not only together",
    fixture: "palette",
    steps: [type("clr")],
    highlighted: "Calendar",
    query: "clr",
    shown: ["Calendar", "Calculator"],
  },
  {
    name: "Matches keep their written order, and the first one is highlighted rather than the best",
    fixture: "palette",
    steps: [type("e")],
    highlighted: "Calendar",
    query: "e",
    shown: ["Calendar", "Search Emoji", "Profile", "Settings"],
  },
  {
    name: "ArrowDown moves among the matches",
    fixture: "palette",
    steps: [type("cal"), "ArrowDown", "Enter"],
    highlighted: "Calculator",
    query: "cal",
    shown: ["Calendar", "Calculator"],
    ran: ["Calculator"],
  },
  {
    name: "Without a match nothing is highlighted and Enter runs nothing",
    fixture: "palette",
    steps: [type("zzz"), "Enter"],
    highlighted: undefined,
    query: "zzz",
    shown: [],
    groups: [],
    ran: [],
  },
  // Escape
  {
    name: "Escape clears the search and highlights the first option again",
    fixture: "palette",
    steps: [type("pro"), "Escape"],
    highlighted: "Calendar",
    query: "",
    shown: all,
  },
  {
    name: "Escape with an empty search leaves the highlight",
    fixture: "palette",
    steps: ["ArrowDown", "Escape"],
    highlighted: "Calculator",
    query: "",
  },
]
