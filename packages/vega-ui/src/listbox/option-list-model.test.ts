import { fuzzyScore } from "@ui-sdk/core/text-match"
import { describe, expect, it } from "vitest"

import { replayComboboxCase } from "../combobox/combobox-cases"
import {
  comboboxFixtures,
  comboboxKeyCases,
} from "../combobox/combobox-contract-cases"
import { comboboxMatches } from "../combobox/combobox-model"
import { replayCommandCase } from "../command/command-cases"
import {
  commandFixtures,
  commandKeyCases,
} from "../command/command-contract-cases"
import { commandOptionScore } from "../command/command-model"
import { replaySelectCase } from "../select/select-cases"
import { selectFixtures, selectKeyCases } from "../select/select-contract-cases"
import { listMove, type ListOption } from "./listbox-model"

describe("the Select model meets its keyboard contract", () => {
  it.each(selectKeyCases)("$name", (c) => {
    const outcome = replaySelectCase(c, selectFixtures[c.fixture])
    expect(outcome).toEqual({
      open: c.open,
      highlighted: c.open ? c.highlighted : undefined,
      value: c.selected,
    })
  })
})

describe("the Combobox model meets its keyboard contract", () => {
  it.each(comboboxKeyCases)("$name", (c) => {
    const outcome = replayComboboxCase(c, comboboxFixtures[c.fixture])
    expect({
      open: outcome.open,
      highlighted: outcome.highlighted,
      selected: outcome.selected,
      query: outcome.query,
    }).toEqual({
      open: c.open,
      highlighted: c.highlighted,
      selected: c.selected,
      query: c.query,
    })
    if (c.shown) expect(outcome.shown).toEqual(c.shown)
  })
})

describe("the Command model meets its keyboard contract", () => {
  it.each(commandKeyCases)("$name", (c) => {
    const outcome = replayCommandCase(c, commandFixtures[c.fixture], fuzzyScore)
    expect({ highlighted: outcome.highlighted, query: outcome.query }).toEqual({
      highlighted: c.highlighted,
      query: c.query,
    })
    if (c.shown) expect(outcome.shown).toEqual(c.shown)
    if (c.groups) expect(outcome.groups).toEqual(c.groups)
    if (c.ran) expect(outcome.ran).toEqual(c.ran)
  })
})

describe("listMove", () => {
  const options: ListOption[] = [
    { value: "a", label: "A", disabled: true },
    { value: "b", label: "B" },
    { value: "c", label: "C" },
  ]

  it("never lands on a disabled option", () => {
    expect(listMove(options, undefined, "first")).toBe("b")
    expect(listMove(options, "c", 1)).toBe("b")
    expect(listMove(options, "b", "page-up")).toBe("b")
  })

  it("does nothing without an enabled option", () => {
    expect(listMove([{ value: "a", label: "A", disabled: true }], "a", 1)).toBe(
      undefined
    )
  })
})

describe("matching", () => {
  it("folds case and accents for Combobox", () => {
    expect(comboboxMatches("Éclair", "ecl")).toBe(true)
    expect(comboboxMatches("Apple", "  ")).toBe(true)
    expect(comboboxMatches("Apple", "pl", "startsWith")).toBe(false)
  })

  it("weighs Command keywords below the label", () => {
    const option = { value: "x", label: "Profile", keywords: ["account"] }
    expect(commandOptionScore(option, "acc", fuzzyScore)).toBeCloseTo(
      fuzzyScore("account", "acc") * 0.95
    )
  })
})
