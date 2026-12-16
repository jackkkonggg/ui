import { describe, expect, it } from "vitest"

import { layersPressedOutside, type PressLayer } from "./overlay-placement"

const at = (x: number) => [{ x, y: 0, width: 10, height: 10 }]
const layer = (owner: string, x: number, extra: Partial<PressLayer> = {}) => ({
  owner,
  modal: false,
  frames: at(x),
  closesOnOutsidePress: true,
  ...extra,
})

describe("layersPressedOutside", () => {
  it("closes a popover pressed outside", () => {
    expect(layersPressedOutside([layer("popover", 0)], 50, 5)).toEqual([
      "popover",
    ])
  })

  it("keeps a popover open when the press lands inside it", () => {
    expect(layersPressedOutside([layer("popover", 0)], 5, 5)).toEqual([])
  })

  it("closes a popover beneath an unrelated tooltip", () => {
    const layers = [layer("popover", 0), layer("tooltip", 100)]
    expect(layersPressedOutside(layers, 105, 5)).toEqual(["popover"])
    expect(layersPressedOutside(layers, 50, 5)).toEqual(["tooltip", "popover"])
  })

  it("counts a press inside a nested layer as inside its parents", () => {
    const layers = [
      layer("popover", 0),
      layer("select", 100, { parent: "popover" }),
    ]
    expect(layersPressedOutside(layers, 105, 5)).toEqual([])
  })

  it("stops at a modal layer", () => {
    const layers = [
      layer("popover", 0),
      layer("dialog", 100, { modal: true }),
      layer("tooltip", 200),
    ]
    expect(layersPressedOutside(layers, 50, 5)).toEqual(["tooltip"])
  })

  it("leaves layers that don't close on an outside press", () => {
    const layers = [layer("hover", 0, { closesOnOutsidePress: false })]
    expect(layersPressedOutside(layers, 50, 5)).toEqual([])
  })
})
