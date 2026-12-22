import { describe, expect, it } from "vitest"

import {
  carouselKeyCases,
  type CarouselKeyCase,
} from "./carousel-contract-cases"
import { carouselKey, stepPage } from "./carousel-model"

/** Replays a case through the model. */
function replayCarouselCase(c: CarouselKeyCase): { pages: number[] } {
  let page = 1
  const pages: number[] = []
  for (const key of c.keys) {
    const next = carouselKey(page, key, {
      count: c.count,
      loop: c.props.loop,
      orientation: c.props.orientation,
      direction: c.direction,
    })
    if (next === undefined || next === page) continue
    page = next
    pages.push(page)
  }
  return { pages }
}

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
