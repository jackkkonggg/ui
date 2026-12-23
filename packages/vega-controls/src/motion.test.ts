import { controls, motionCurve } from "@jackkkonggg/vega-tokens"
import assert from "node:assert/strict"
import { test } from "vitest"

test("a button settles on the shared spring", () => {
  const [x1, y1, x2, y2] = controls.settleCurve
  const bezier = (t: number, a: number, b: number) =>
    3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t * t * b + t ** 3
  const at = (x: number) => {
    let low = 0
    let high = 1
    for (let step = 0; step < 40; step += 1) {
      const middle = (low + high) / 2
      if (bezier(middle, x1, x2) < x) low = middle
      else high = middle
    }
    return bezier(low, y1, y2)
  }
  const { spring } = motionCurve
  for (const [index, value] of spring.entries()) {
    const off = Math.abs(at(index / (spring.length - 1)) - value)
    assert.ok(
      off < 0.02,
      `sample ${index} is ${off.toFixed(3)} from the spring`
    )
  }
})
