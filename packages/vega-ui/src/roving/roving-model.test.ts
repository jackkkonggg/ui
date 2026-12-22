import { describe, expect, it } from "vitest"

import { radioGroupKeyCases } from "../radio-group/radio-group-contract-cases"
import { radioGroupBehaviour } from "../radio-group/radio-group-model"
import { tabsKeyCases } from "../tabs/tabs-contract-cases"
import { tabsBehaviour } from "../tabs/tabs-model"
import { toggleGroupKeyCases } from "../toggle-group/toggle-group-contract-cases"
import { toggleGroupBehaviour } from "../toggle-group/toggle-group-model"
import type { RovingKeyCase } from "./roving-cases"
import {
  rovingFocusForKey,
  rovingKeysFor,
  rovingStop,
  selectionAfterFocus,
  type RovingBehaviour,
} from "./roving-model"

function replayCase(
  c: RovingKeyCase,
  { options, selectionFollowsFocus }: RovingBehaviour
): { focused: string; selected: string } {
  let focused = c.start
  let selected = c.start
  for (const key of c.keys) {
    const next = rovingFocusForKey(
      c.items,
      focused,
      key,
      options(c.orientation, c.direction)
    )
    if (next === undefined) continue
    focused = next
    if (selectionFollowsFocus)
      selected = selectionAfterFocus(c.items, focused, selected) ?? selected
  }
  return { focused, selected }
}

describe.each([
  ["Tabs", tabsKeyCases, tabsBehaviour],
  ["RadioGroup", radioGroupKeyCases, radioGroupBehaviour],
  ["ToggleGroup", toggleGroupKeyCases, toggleGroupBehaviour],
] as const)(
  "the %s model meets its keyboard contract",
  (_, cases, behaviour) => {
    it.each(cases)("$name", (c) => {
      expect(replayCase(c, behaviour)).toEqual({
        focused: c.focused,
        selected: c.selected,
      })
    })
  }
)

describe("rovingFocusForKey", () => {
  const options = {
    axis: "horizontal",
    disabledFocusable: false,
    homeEnd: true,
  } as const

  it("does nothing without a reachable item", () => {
    expect(
      rovingFocusForKey([], undefined, "ArrowRight", options)
    ).toBeUndefined()
    expect(
      rovingFocusForKey([{ value: "a", disabled: true }], "a", "Home", options)
    ).toBeUndefined()
  })
})

describe("rovingStop", () => {
  const items = [
    { value: "home", disabled: true },
    { value: "help" },
    { value: "about" },
  ]

  it("keeps an enabled selection", () => {
    expect(rovingStop(items, "about")).toBe("about")
  })

  it("falls back to the first enabled item", () => {
    expect(rovingStop(items, "home")).toBe("help")
    expect(rovingStop(items, undefined)).toBe("help")
  })
})

describe("rovingKeysFor", () => {
  it("leaves the cross-axis arrows to the page", () => {
    expect(rovingKeysFor({ axis: "horizontal", homeEnd: true })).not.toContain(
      "ArrowDown"
    )
    expect(rovingKeysFor({ axis: "vertical", homeEnd: true })).not.toContain(
      "ArrowRight"
    )
  })

  it("leaves Home and End to the page when the set ignores them", () => {
    expect(rovingKeysFor({ axis: "both", homeEnd: false })).not.toContain(
      "Home"
    )
  })
})
