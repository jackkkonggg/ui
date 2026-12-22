import { describe, expect, it } from "vitest"

import { accordionLocked, accordionToggle } from "./accordion-model"

describe("accordionToggle", () => {
  it("keeps one item open without multiple", () => {
    expect(accordionToggle(["a"], "b")).toEqual(["b"])
    expect(accordionToggle(["a"], "b", { multiple: true })).toEqual(["a", "b"])
  })

  it("locks the open item only when single and not collapsible", () => {
    expect(accordionLocked(["a"], "a", { collapsible: false })).toBe(true)
    expect(accordionLocked(["a"], "a")).toBe(false)
    expect(
      accordionLocked(["a"], "a", { collapsible: false, multiple: true })
    ).toBe(false)
    expect(accordionToggle(["a"], "a", { collapsible: false })).toBeUndefined()
  })
})
