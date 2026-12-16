import { describe, expect, it } from "vitest"

import { replayResizableCase } from "./resizable-cases"
import { resizableKeyCases } from "./resizable-contract-cases"
import { fitLayout, panelConstraints, resizableKey } from "./resizable-model"

describe("the Resizable model meets its keyboard contract", () => {
  it.each(resizableKeyCases)("$name", (c) => {
    expect(replayResizableCase(c)).toEqual({
      changes: c.changes,
      commits: c.commits,
    })
  })
})

describe("fitLayout", () => {
  it("scales a layout to 100 within each panel's limits", () => {
    const panels = [panelConstraints({ maxSize: 40 }), panelConstraints({})]
    expect(fitLayout([1, 1], panels)).toEqual([40, 60])
  })
})

describe("resizableKey", () => {
  it("ignores keys a handle doesn't take", () => {
    const panels = [panelConstraints({}), panelConstraints({})]
    expect(resizableKey([50, 50], panels, 0, "PageUp", {})).toBeUndefined()
  })
})
