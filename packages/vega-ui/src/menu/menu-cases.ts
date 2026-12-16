import type { RovingDirection } from "../roving/roving-model"
import {
  menubarKey,
  menubarNeighbour,
  menuKey,
  menuOpenFocus,
  type MenubarTrigger,
  type MenuNode,
  type TypeaheadState,
} from "./menu-model"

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

type Level = {
  items: readonly MenuNode[]
  highlighted: string | undefined
  typeahead?: TypeaheadState
}

/** Replays a case through the model, from focus on the first menu's trigger. */
export function replayMenuCase(
  c: MenuKeyCase,
  fixture: MenuFixture
): MenuOutcome {
  const triggers: MenubarTrigger[] = fixture.menus.map((menu) => ({
    value: menu.trigger,
    label: menu.trigger,
    disabled: menu.disabled,
  }))
  let trigger = fixture.menus[0].trigger
  let levels: Level[] = []
  let barTypeahead: TypeaheadState | undefined
  let now = 0
  const checked = new Set<string>()
  const label = (items: readonly MenuNode[], value: string | undefined) =>
    items.find((item) => item.value === value)?.label

  const openMenu = (name: string, focus: "first" | "last") => {
    const menu = fixture.menus.find((item) => item.trigger === name)!
    trigger = name
    levels = [
      {
        items: menu.items,
        highlighted:
          focus === "first" ? menu.items[0]?.value : menu.items.at(-1)?.value,
      },
    ]
  }

  for (const step of c.keys) {
    if (typeof step !== "string") {
      now += step.wait
      continue
    }
    const key = step
    if (!levels.length) {
      if (fixture.bar) {
        const result = menubarKey(
          triggers,
          trigger,
          key,
          { direction: c.direction, typeahead: barTypeahead },
          now
        )
        barTypeahead = result.typeahead
        if (result.action.type === "focus") trigger = result.action.value
        if (result.action.type === "open")
          openMenu(trigger, result.action.focus)
      } else {
        const focus = menuOpenFocus(key)
        const menu = fixture.menus[0]
        if (focus && !menu.disabled) openMenu(menu.trigger, focus)
      }
      continue
    }
    const level = levels[levels.length - 1]
    const { action, typeahead } = menuKey(
      {
        items: level.items,
        highlighted: level.highlighted,
        submenu: levels.length > 1,
        inBar: fixture.bar,
        direction: c.direction,
        typeahead: level.typeahead,
      },
      key,
      now
    )
    level.typeahead = typeahead
    switch (action.type) {
      case "highlight":
        level.highlighted = action.value
        break
      case "open-submenu": {
        const items =
          level.items.find((item) => item.value === action.value)?.items ?? []
        levels = [...levels, { items, highlighted: items[0]?.value }]
        break
      }
      case "close-submenu":
        levels = levels.slice(0, -1)
        break
      case "bar": {
        const next = menubarNeighbour(triggers, trigger, action.by)
        if (!next) break
        if (next.disabled) {
          levels = []
          trigger = next.value
        } else openMenu(next.value, "first")
        break
      }
      case "close":
        levels = []
        break
      case "choose": {
        const item = level.items.find((node) => node.value === action.value)!
        if (action.closes) levels = []
        else if (checked.has(item.label)) checked.delete(item.label)
        else checked.add(item.label)
        break
      }
    }
  }
  const top = levels.at(-1)
  return {
    focused: top
      ? (label(top.items, top.highlighted) ?? "menu")
      : (triggers.find((item) => item.value === trigger)?.label ?? trigger),
    open: levels.length,
    checked: [...checked].sort(),
  }
}
