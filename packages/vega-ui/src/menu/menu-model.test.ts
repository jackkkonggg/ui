import { describe, expect, it } from "vitest"

import { replayMenuCase } from "./menu-cases"
import { menuFixtures, menuKeyCases } from "./menu-contract-cases"
import { menuKey, typeahead } from "./menu-model"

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
