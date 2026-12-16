import { describe, expect, it } from "vitest"

import { replayCarouselCase } from "./carousel-cases"
import { carouselKeyCases } from "./carousel-contract-cases"
import { carouselKey, stepPage } from "./carousel-model"

describe("the Carousel model meets its keyboard contract", () => {
  it.each(carouselKeyCases)("$name", (c) => {
    expect(replayCarouselCase(c)).toEqual({ pages: c.pages })
  })
})

describe("stepPage", () => {
  it("never wraps a single page", () => {
    expect(stepPage(1, 1, 1, true)).toBe(1)
  })
})

describe("carouselKey", () => {
  it("handles nothing without pages", () => {
    expect(carouselKey(1, "End", { count: 0 })).toBeUndefined()
  })
})
