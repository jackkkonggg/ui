import { describe, expect, it } from "vitest"

import { layersPressedOutside, type PressLayer } from "./overlay-placement"

/** Each layer is a 10-wide strip starting at its `x`; a press is a point on that line. */
type Strip = { from: number }
const layer = (
  owner: string,
  from: number,
  extra: Partial<PressLayer<Strip>> = {}
): PressLayer<Strip> => ({
  owner,
  modal: false,
  regions: [{ from }],
  closesOnOutsidePress: true,
  ...extra,
})
const pressAt =
  (x: number) =>
  ({ from }: Strip) =>
    x >= from && x <= from + 10

describe("layersPressedOutside", () => {
  it("closes a popover pressed outside", () => {
    expect(layersPressedOutside([layer("popover", 0)], pressAt(50))).toEqual([
      "popover",
    ])
  })

  it("keeps a popover open when the press lands inside it", () => {
    expect(layersPressedOutside([layer("popover", 0)], pressAt(5))).toEqual([])
  })

  it("closes a popover beneath an unrelated tooltip", () => {
    const layers = [layer("popover", 0), layer("tooltip", 100)]
    expect(layersPressedOutside(layers, pressAt(105))).toEqual(["popover"])
    expect(layersPressedOutside(layers, pressAt(50))).toEqual([
      "tooltip",
      "popover",
    ])
  })

  it("counts a press inside a nested layer as inside its parents", () => {
    const layers = [
      layer("popover", 0),
      layer("select", 100, { parent: "popover" }),
    ]
    expect(layersPressedOutside(layers, pressAt(105))).toEqual([])
  })

  it("stops at a modal layer", () => {
    const layers = [
      layer("popover", 0),
      layer("dialog", 100, { modal: true }),
      layer("tooltip", 200),
    ]
    expect(layersPressedOutside(layers, pressAt(50))).toEqual(["tooltip"])
  })

  it("leaves layers that don't close on an outside press", () => {
    const layers = [layer("hover", 0, { closesOnOutsidePress: false })]
    expect(layersPressedOutside(layers, pressAt(50))).toEqual([])
  })
})
