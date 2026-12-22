import * as uiSdk from "@ui-sdk/core/number"
import { describe, expect, it } from "vitest"

import { sliderKeyCases, type SliderKeyCase } from "./slider-contract-cases"
import {
  maxOnGrid,
  normalizeSliderValues,
  sliderKey,
  sliderRange,
  snapToStep,
  type SliderKeyOptions,
} from "./slider-model"
import { type SliderValue } from "./slider.types"

/** Replays a case through the model. */
function replaySliderCase(c: SliderKeyCase): {
  changes: SliderValue[]
  commits: SliderValue[]
} {
  const range = sliderRange(c.props)
  const single = typeof c.props.defaultValue === "number"
  let values: readonly number[] = single
    ? [c.props.defaultValue as number]
    : (c.props.defaultValue as number[])
  const shape = (v: readonly number[]): SliderValue => (single ? v[0] : [...v])
  const changes: SliderValue[] = []
  const commits: SliderValue[] = []
  if (c.props.disabled) return { changes, commits }
  for (const { key, shift } of c.keys) {
    const options: SliderKeyOptions = {
      shift,
      direction: c.direction,
      orientation: c.props.orientation,
    }
    const next = sliderKey(values, c.thumb ?? 0, key, range, options)
    if (!next || next === values) continue
    values = next
    changes.push(shape(values))
    commits.push(shape(values))
  }
  return { changes, commits }
}

describe("the Slider model meets its keyboard contract", () => {
  it.each(sliderKeyCases)("$name", (c) => {
    expect(replaySliderCase(c)).toEqual({
      changes: c.changes,
      commits: c.commits,
    })
  })
})

describe("slider value maths matches ui-sdk's", () => {
  const ranges = [
    sliderRange({}),
    sliderRange({ step: 5, max: 22 }),
    sliderRange({ min: -1, max: 1, step: 0.1 }),
    sliderRange({ min: 0.5, max: 10, step: 0.25 }),
    sliderRange({ max: 7, step: 3 }),
  ]
  const values = [
    -5, -1, -0.95, 0, 0.13, 0.5, 1, 3, 4.9, 7, 21.9, 22, 99.5, 120,
  ]

  it.each(ranges)("snaps like ui-sdk for %o", (range) => {
    expect(maxOnGrid(range)).toBe(uiSdk.maxOnGrid(range))
    for (const value of values)
      expect(snapToStep(value, range)).toBe(uiSdk.scrubTo(value, range).value)
  })

  it.each(ranges)("steps and pages like ui-sdk for %o", (range) => {
    for (const value of values.map((v) => snapToStep(v, range))) {
      for (const direction of [1, -1] as const) {
        for (const size of ["step", "large"] as const) {
          const key =
            size === "large"
              ? direction > 0
                ? "PageUp"
                : "PageDown"
              : direction > 0
                ? "ArrowRight"
                : "ArrowLeft"
          const ours = sliderKey([value], 0, key, range)
          const theirs = uiSdk.stepBy(value, { direction, size }, range)
          expect(ours?.[0]).toBe(Math.min(theirs, maxOnGrid(range)))
        }
      }
    }
  })
})

describe("sliderKey", () => {
  const range = sliderRange({})

  it("returns undefined for keys it doesn't claim", () => {
    expect(sliderKey([50], 0, "Enter", range)).toBeUndefined()
    expect(sliderKey([50], 0, "a", range)).toBeUndefined()
  })

  it("returns the same array when a claimed key can't move", () => {
    const values = [100]
    expect(sliderKey(values, 0, "End", range)).toBe(values)
  })

  it("normalizes values into the range, sorted", () => {
    expect(normalizeSliderValues([120, -3, 40], range)).toEqual([0, 40, 100])
  })
})
