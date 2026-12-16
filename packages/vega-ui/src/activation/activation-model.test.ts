import { describe, expect, it } from "vitest"

import { checkboxKeyCases } from "../checkbox/checkbox-contract-cases"
import { switchKeyCases } from "../switch/switch-contract-cases"
import { toggleKeyCases } from "../toggle/toggle-contract-cases"
import { replayActivation } from "./activation-cases"
import { activates, pressedState } from "./activation-model"

describe.each([
  ["checkbox", checkboxKeyCases],
  ["switch", switchKeyCases],
  ["toggle", toggleKeyCases],
] as const)("the %s model meets its keyboard contract", (kind, cases) => {
  it.each(cases)("$name", (c) => {
    expect(replayActivation(kind, c)).toEqual(c.expected)
  })
})

describe("activation", () => {
  it("leaves Enter to the form for checkboxes and switches only", () => {
    expect(activates("checkbox", "Enter")).toBe(false)
    expect(activates("switch", "Enter")).toBe(false)
    expect(activates("toggle", "Enter")).toBe(true)
  })

  it("checks an indeterminate or unchecked control and unchecks a checked one", () => {
    expect(pressedState("indeterminate")).toBe(true)
    expect(pressedState(false)).toBe(true)
    expect(pressedState(true)).toBe(false)
  })
})
