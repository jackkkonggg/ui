import type { RovingDirection } from "../roving/roving-model"
import type { MenuNode } from "./menu-model"

/** One menu of a fixture: the trigger that opens it and its items. */
export type MenuFixtureMenu = Readonly<{
  trigger: string
  disabled?: boolean
  items: readonly MenuNode[]
}>

/** What a case renders. A dropdown has one menu; a menubar has several side by side. */
export type MenuFixture = Readonly<{
  bar: boolean
  menus: readonly MenuFixtureMenu[]
}>

/** A key name as `KeyboardEvent.key` spells it, or a pause in milliseconds, for typeahead timing. */
export type MenuStep = string | Readonly<{ wait: number }>

export type MenuKeyCase = Readonly<{
  name: string
  fixture: "dropdown" | "menubar"
  direction?: RovingDirection
  keys: readonly MenuStep[]
  /** The label of the focused trigger or item after the keys. */
  focused: string
  /** How many menu levels are open: 0 closed, 1 a menu, 2 a menu and a submenu. */
  open: number
  /** Labels of the checked checkbox items, when the case toggles any. */
  checked?: readonly string[]
}>

export type MenuOutcome = Readonly<{
  focused: string
  open: number
  checked: readonly string[]
}>

/**
 * The fixtures every host renders for the cases. Each item's accessible name is its label. Banana is disabled,
 * Cherry opens a submenu and Bold is a checkbox item; in the menubar, Edit is disabled.
 */
export const menuFixtures: Readonly<
  Record<MenuKeyCase["fixture"], MenuFixture>
> = {
  dropdown: {
    bar: false,
    menus: [
      {
        trigger: "Actions",
        items: [
          { value: "apple", label: "Apple" },
          { value: "banana", label: "Banana", disabled: true },
          { value: "blueberry", label: "Blueberry" },
          {
            value: "cherry",
            label: "Cherry",
            items: [
              { value: "dark", label: "Dark" },
              { value: "light", label: "Light" },
            ],
          },
          { value: "bold", label: "Bold", kind: "checkbox" },
        ],
      },
    ],
  },
  menubar: {
    bar: true,
    menus: [
      {
        trigger: "File",
        items: [
          { value: "new", label: "New" },
          { value: "open", label: "Open" },
        ],
      },
      {
        trigger: "Edit",
        disabled: true,
        items: [{ value: "undo", label: "Undo" }],
      },
      { trigger: "View", items: [{ value: "zoom", label: "Zoom" }] },
    ],
  },
}

const dropdown = (
  name: string,
  keys: MenuKeyCase["keys"],
  focused: string,
  open: number,
  extra: Partial<MenuKeyCase> = {}
): MenuKeyCase => ({ name, fixture: "dropdown", keys, focused, open, ...extra })

const menubar = (
  name: string,
  keys: MenuKeyCase["keys"],
  focused: string,
  open: number,
  extra: Partial<MenuKeyCase> = {}
): MenuKeyCase => ({ name, fixture: "menubar", keys, focused, open, ...extra })

/** Measured on the web registry components; every host must produce the same focus, open levels and checks. */
export const menuKeyCases: readonly MenuKeyCase[] = [
  dropdown("ArrowDown opens at the first item", ["ArrowDown"], "Apple", 1),
  dropdown("ArrowUp opens at the last item", ["ArrowUp"], "Bold", 1),
  dropdown("Enter opens at the first item", ["Enter"], "Apple", 1),
  dropdown("Space opens at the first item", [" "], "Apple", 1),
  dropdown(
    "an arrow reaches a disabled item",
    ["ArrowDown", "ArrowDown"],
    "Banana",
    1
  ),
  dropdown(
    "ArrowDown wraps to the first item",
    ["ArrowUp", "ArrowDown"],
    "Apple",
    1
  ),
  dropdown(
    "ArrowUp wraps to the last item",
    ["ArrowDown", "ArrowUp"],
    "Bold",
    1
  ),
  dropdown("End reaches the last item", ["ArrowDown", "End"], "Bold", 1),
  dropdown(
    "Home reaches the first item",
    ["ArrowDown", "End", "Home"],
    "Apple",
    1
  ),
  dropdown(
    "PageDown and PageUp act as End and Home",
    ["ArrowDown", "PageDown", "ArrowUp", "PageUp"],
    "Apple",
    1
  ),
  dropdown(
    "typeahead matches a disabled item",
    ["ArrowDown", "b"],
    "Banana",
    1
  ),
  dropdown(
    "repeating a letter cycles through its matches",
    ["ArrowDown", "b", "b", "b"],
    "Bold",
    1
  ),
  dropdown(
    "typed letters build one query",
    ["ArrowDown", "b", "l"],
    "Blueberry",
    1
  ),
  dropdown(
    "the query survives a short pause",
    ["ArrowDown", "b", { wait: 450 }, "l"],
    "Blueberry",
    1
  ),
  dropdown(
    "a pause of 500 ms clears the query",
    ["ArrowDown", "b", { wait: 600 }, "l"],
    "Banana",
    1
  ),
  dropdown(
    "a new query starts after the pause",
    ["ArrowDown", "b", "l", { wait: 600 }, "a"],
    "Apple",
    1
  ),
  dropdown(
    "an unmatched letter keeps the highlight",
    ["ArrowDown", "z"],
    "Apple",
    1
  ),
  dropdown(
    "Enter on a disabled item does nothing",
    ["ArrowDown", "ArrowDown", "Enter"],
    "Banana",
    1
  ),
  dropdown(
    "Enter chooses an item and returns to the trigger",
    ["ArrowDown", "Enter"],
    "Actions",
    0
  ),
  dropdown(
    "Escape closes and returns to the trigger",
    ["ArrowDown", "Escape"],
    "Actions",
    0
  ),
  dropdown("Tab closes the menu", ["ArrowDown", "Tab"], "Actions", 0),
  dropdown(
    "ArrowRight on a plain item does nothing",
    ["ArrowDown", "ArrowRight"],
    "Apple",
    1
  ),
  dropdown(
    "ArrowRight opens a submenu at its first item",
    ["ArrowDown", "c", "ArrowRight"],
    "Dark",
    2
  ),
  dropdown("Enter opens a submenu", ["ArrowDown", "c", "Enter"], "Dark", 2),
  dropdown("Space opens a submenu", ["ArrowDown", "c", " "], "Dark", 2),
  dropdown(
    "ArrowLeft closes a submenu onto its item",
    ["ArrowDown", "c", "ArrowRight", "ArrowLeft"],
    "Cherry",
    1
  ),
  dropdown(
    "Escape closes only the submenu",
    ["ArrowDown", "c", "ArrowRight", "Escape"],
    "Cherry",
    1
  ),
  dropdown(
    "typeahead works inside a submenu",
    ["ArrowDown", "c", "ArrowRight", "l"],
    "Light",
    2
  ),
  dropdown(
    "choosing a submenu item closes every level",
    ["ArrowDown", "c", "ArrowRight", "Enter"],
    "Actions",
    0
  ),
  dropdown(
    "right-to-left: ArrowLeft opens a submenu",
    ["ArrowDown", "c", "ArrowLeft"],
    "Dark",
    2,
    { direction: "rtl" }
  ),
  dropdown(
    "right-to-left: ArrowRight closes a submenu",
    ["ArrowDown", "c", "ArrowLeft", "ArrowRight"],
    "Cherry",
    1,
    { direction: "rtl" }
  ),
  dropdown(
    "Enter toggles a checkbox item and keeps the menu open",
    ["ArrowUp", "Enter"],
    "Bold",
    1,
    { checked: ["Bold"] }
  ),
  dropdown(
    "Space toggles a checkbox item back",
    ["ArrowUp", "Enter", " "],
    "Bold",
    1,
    { checked: [] }
  ),
  menubar("ArrowRight reaches a disabled trigger", ["ArrowRight"], "Edit", 0),
  menubar(
    "ArrowRight wraps along the menubar",
    ["ArrowRight", "ArrowRight", "ArrowRight"],
    "File",
    0
  ),
  menubar("ArrowLeft wraps along the menubar", ["ArrowLeft"], "View", 0),
  menubar("End reaches the last trigger", ["End"], "View", 0),
  menubar("Home reaches the first trigger", ["End", "Home"], "File", 0),
  menubar("typeahead matches a trigger", ["v"], "View", 0),
  menubar(
    "trigger typeahead clears after a pause",
    ["v", { wait: 600 }, "f"],
    "File",
    0
  ),
  menubar("ArrowDown opens a menu", ["ArrowDown"], "New", 1),
  menubar("Enter opens a menu", ["Enter"], "New", 1),
  menubar("ArrowUp opens a menu at its last item", ["ArrowUp"], "Open", 1),
  menubar(
    "a disabled trigger doesn't open",
    ["ArrowRight", "ArrowDown"],
    "Edit",
    0
  ),
  menubar(
    "ArrowRight in an open menu stops on a disabled trigger, closed",
    ["ArrowDown", "ArrowRight"],
    "Edit",
    0
  ),
  menubar(
    "ArrowLeft in an open menu opens the previous menu, wrapping",
    ["ArrowDown", "ArrowLeft"],
    "Zoom",
    1
  ),
  menubar(
    "Escape returns to the menubar trigger",
    ["ArrowDown", "Escape"],
    "File",
    0
  ),
  menubar("right-to-left: ArrowLeft moves forward", ["ArrowLeft"], "Edit", 0, {
    direction: "rtl",
  }),
  menubar(
    "right-to-left: ArrowRight in an open menu opens the previous menu",
    ["ArrowDown", "ArrowRight"],
    "Zoom",
    1,
    { direction: "rtl" }
  ),
]
