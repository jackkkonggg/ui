import { describe, expect, it } from "vitest"

import { createHoverIntent } from "./hover-intent"

describe("createHoverIntent", () => {
  it("ignores a row that renders under a resting pointer", () => {
    const intent = createHoverIntent()
    intent.reset(0)
    expect(intent.moves({ x: 10, y: 10 }, 20)).toBe(false)
  })

  it("keeps ignoring hover-ins at the resting spot", () => {
    const intent = createHoverIntent()
    intent.reset(0)
    intent.moves({ x: 10, y: 10 }, 20)
    expect(intent.moves({ x: 10, y: 10 }, 5000)).toBe(false)
  })

  it("counts a hover-in once the pointer has moved, and every one after", () => {
    const intent = createHoverIntent()
    intent.reset(0)
    intent.moves({ x: 10, y: 10 }, 20)
    expect(intent.moves({ x: 10, y: 40 }, 900)).toBe(true)
    expect(intent.moves({ x: 10, y: 10 }, 950)).toBe(true)
  })

  it("counts a hover-in that arrives after the list has settled", () => {
    const intent = createHoverIntent()
    intent.reset(0)
    expect(intent.moves({ x: 10, y: 10 }, 1000)).toBe(true)
  })

  it("starts over when the list resets", () => {
    const intent = createHoverIntent()
    intent.reset(0)
    intent.moves({ x: 10, y: 40 }, 1000)
    intent.reset(2000)
    expect(intent.moves({ x: 10, y: 40 }, 2010)).toBe(false)
  })

  it("counts hover-ins that carry no position", () => {
    const intent = createHoverIntent()
    intent.reset(0)
    expect(intent.moves(undefined, 10)).toBe(true)
  })
})
