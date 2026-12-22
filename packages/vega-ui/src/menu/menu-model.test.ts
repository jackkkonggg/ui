import { describe, expect, it } from "vitest"

import {
  menuFixtures,
  menuKeyCases,
  type MenuFixture,
  type MenuKeyCase,
  type MenuOutcome,
} from "./menu-contract-cases"
import {
  menubarKey,
  menubarNeighbour,
  menuKey,
  menuOpenFocus,
  typeahead,
  type MenubarTrigger,
  type MenuNode,
  type TypeaheadState,
} from "./menu-model"

type Level = {
  items: readonly MenuNode[]
  highlighted: string | undefined
  typeahead?: TypeaheadState
}

/** Replays a case through the model, from focus on the first menu's trigger. */
function replayMenuCase(c: MenuKeyCase, fixture: MenuFixture): MenuOutcome {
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

describe("the menu model meets its keyboard contract", () => {
  it.each(menuKeyCases)("$name", (c) => {
    const outcome = replayMenuCase(c, menuFixtures[c.fixture])
    expect({ focused: outcome.focused, open: outcome.open }).toEqual({
      focused: c.focused,
      open: c.open,
    })
    if (c.checked) expect(outcome.checked).toEqual(c.checked)
  })
})

describe("typeahead", () => {
  const labels = ["Apple", "Banana", "Blueberry", "Éclair"]

  it("matches without case or accents", () => {
    expect(typeahead(undefined, "e", labels, 0, 0).index).toBe(3)
    expect(typeahead(undefined, "A", labels, 1, 0).index).toBe(0)
  })

  it("ignores a leading Space, which chooses instead", () => {
    expect(typeahead(undefined, " ", labels, 0, 0)).toEqual({
      state: undefined,
      index: -1,
    })
  })

  it("expires exactly at the timeout", () => {
    const first = typeahead(undefined, "b", labels, 0, 0)
    expect(typeahead(first.state, "l", labels, first.index, 499).index).toBe(2)
    expect(typeahead(first.state, "l", labels, first.index, 500).index).toBe(-1)
  })
})

describe("menuKey", () => {
  const items = [
    { value: "a", label: "A" },
    { value: "b", label: "B", kind: "radio" as const },
  ]

  it("keeps the menu open after choosing a radio item", () => {
    expect(
      menuKey(
        { items, highlighted: "b", submenu: false, inBar: false },
        "Enter",
        0
      ).action
    ).toEqual({ type: "choose", value: "b", closes: false })
  })

  it("leaves unknown keys alone", () => {
    expect(
      menuKey(
        { items, highlighted: "a", submenu: false, inBar: false },
        "F2",
        0
      ).action
    ).toEqual({ type: "none" })
  })
})
