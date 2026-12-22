import { fuzzyScore } from "@ui-sdk/core/text-match"
import { describe, expect, it } from "vitest"

import {
  comboboxFixtures,
  comboboxKeyCases,
  type ComboboxKeyCase,
} from "../combobox/combobox-contract-cases"
import {
  comboboxInitial,
  comboboxKey,
  comboboxMatches,
  comboboxType,
  comboboxVisible,
} from "../combobox/combobox-model"
import {
  commandFixtures,
  commandKeyCases,
  type CommandKeyCase,
} from "../command/command-contract-cases"
import {
  commandGroups,
  commandInitial,
  commandKey,
  commandOptionScore,
  commandType,
  commandVisible,
  type CommandOption,
  type CommandScore,
} from "../command/command-model"
import { type TypeaheadState } from "../menu/menu-model"
import {
  selectFixtures,
  selectKeyCases,
  type SelectKeyCase,
} from "../select/select-contract-cases"
import { selectListKey, selectTriggerKey } from "../select/select-model"
import { listMove, type ListOption } from "./listbox-model"

type SelectOutcome = Readonly<{
  open: boolean
  highlighted: string | undefined
  value: string | null
}>

/** Replays a case through the model, from focus on the closed trigger. */
function replaySelectCase(
  c: SelectKeyCase,
  options: readonly ListOption[]
): SelectOutcome {
  let open = false
  let highlighted: string | undefined
  let value: string | null = c.value ?? null
  let typeahead: TypeaheadState | undefined
  let now = 0
  for (const step of c.steps) {
    if (typeof step !== "string") {
      if ("wait" in step) now += step.wait
      continue
    }
    if (open) {
      const result = selectListKey(options, highlighted, step, typeahead, now)
      typeahead = result.typeahead
      const { action } = result
      if (action.type === "highlight") highlighted = action.value
      else if (action.type === "choose") {
        value = action.value
        open = false
        highlighted = undefined
      } else if (action.type === "close") {
        open = false
        highlighted = undefined
      }
    } else {
      const result = selectTriggerKey(options, value, step, typeahead, now)
      typeahead = result.typeahead
      const { action } = result
      if (action.type === "open") {
        open = true
        highlighted = action.highlight
      } else if (action.type === "change") value = action.value
    }
  }
  return { open, highlighted: open ? highlighted : undefined, value }
}

type ComboboxOutcome = Readonly<{
  open: boolean
  highlighted: string | undefined
  selected: string | null
  query: string
  shown: readonly string[]
}>

/** Replays a case through the model, from focus in the closed field. */
function replayComboboxCase(
  c: ComboboxKeyCase,
  options: readonly ListOption[]
): ComboboxOutcome {
  const settings = { filter: c.filter, autoHighlight: c.autoHighlight }
  let state = comboboxInitial(options, c.value ?? null)
  for (const step of c.steps) {
    if (typeof step === "string")
      state = comboboxKey(options, state, step, settings).state
    else if ("type" in step)
      state = comboboxType(options, state, state.query + step.type, settings)
  }
  return {
    open: state.open,
    highlighted: state.open ? state.highlighted : undefined,
    selected: state.value,
    query: state.query,
    shown: state.open
      ? comboboxVisible(options, state, c.filter).map((option) => option.value)
      : [],
  }
}

type CommandOutcome = Readonly<{
  highlighted: string | undefined
  query: string
  shown: readonly string[]
  groups: readonly string[]
  ran: readonly string[]
}>

/** Replays a case through the model, from focus in the search field. */
function replayCommandCase(
  c: CommandKeyCase,
  options: readonly CommandOption[],
  score: CommandScore
): CommandOutcome {
  let state = commandInitial(options)
  const ran: string[] = []
  for (const step of c.steps) {
    if (typeof step === "string") {
      const result = commandKey(options, state, step, score)
      state = result.state
      if (result.ran !== undefined) ran.push(result.ran)
    } else if ("type" in step)
      state = commandType(options, state.query + step.type, score)
  }
  const visible = commandVisible(options, state.query, score)
  return {
    highlighted: state.highlighted,
    query: state.query,
    shown: visible.map((option) => option.value),
    groups: commandGroups(visible),
    ran,
  }
}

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
