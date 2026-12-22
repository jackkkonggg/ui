import { describe, expect, it } from "vitest"

import { checkboxKeyCases } from "../checkbox/checkbox-contract-cases"
import { switchKeyCases } from "../switch/switch-contract-cases"
import { toggleKeyCases } from "../toggle/toggle-contract-cases"
import type { ActivationCase } from "./activation-cases"
import {
  activates,
  pressedState,
  type ActivationKind,
  type ActivationState,
} from "./activation-model"

function replayActivation(
  kind: ActivationKind,
  c: ActivationCase
): ActivationState {
  if (c.disabled) return c.start
  let state = c.start
  for (const key of c.keys)
    if (activates(kind, key)) state = pressedState(state)
  return state
}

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
