import { describe, expect, it } from "vitest"

import { replayNavigationMenuCase } from "./navigation-menu-cases"
import { navigationMenuKeyCases } from "./navigation-menu-contract-cases"
import {
  navigationPanelKey,
  navigationStepIndex,
} from "./navigation-menu-model"

describe("the NavigationMenu model meets its keyboard contract", () => {
  it.each(navigationMenuKeyCases)("$name", (c) => {
    const expected =
      c.focused === undefined
        ? { changes: c.changes }
        : { focused: c.focused, changes: c.changes }
    expect(replayNavigationMenuCase(c)).toEqual(expected)
  })
})

describe("navigationPanelKey", () => {
  it("steps on both axes, swapping inline arrows right-to-left", () => {
    expect(navigationPanelKey("ArrowRight")).toBe(1)
    expect(navigationPanelKey("ArrowRight", "rtl")).toBe(-1)
    expect(navigationPanelKey("ArrowUp")).toBe(-1)
    expect(navigationPanelKey("Tab")).toBeUndefined()
  })
})

describe("navigationStepIndex", () => {
  it("stops at the ends", () => {
    expect(navigationStepIndex(0, -1, 3)).toBe(0)
    expect(navigationStepIndex(2, 1, 3)).toBe(2)
    expect(navigationStepIndex(1, "last", 3)).toBe(2)
  })
})
