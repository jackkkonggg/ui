import { describe, expect, it } from "vitest"

import { replayCollapsibleCase } from "../collapsible/collapsible-cases"
import { collapsibleKeyCases } from "../collapsible/collapsible-contract-cases"
import { collapsibleKey } from "../collapsible/collapsible-model"
import { replayAccordionCase } from "./accordion-cases"
import { accordionKeyCases } from "./accordion-contract-cases"
import { accordionLocked, accordionToggle } from "./accordion-model"

describe("the Accordion model meets its keyboard contract", () => {
  it.each(accordionKeyCases)("$name", (c) => {
    expect(replayAccordionCase(c)).toEqual({
      value: c.expected,
      changes: c.changes,
      focused: c.focused,
    })
  })
})

describe("the Collapsible model meets its keyboard contract", () => {
  it.each(collapsibleKeyCases)("$name", (c) => {
    expect(replayCollapsibleCase(c)).toEqual({
      open: c.expected,
      changes: c.changes,
    })
  })
})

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

describe("collapsibleKey", () => {
  it("ignores keys other than Enter and Space", () => {
    expect(collapsibleKey(false, "Escape")).toBeUndefined()
    expect(collapsibleKey(false, "Enter")).toBe(true)
  })
})
