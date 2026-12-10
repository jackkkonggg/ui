// @vitest-environment jsdom

import { createElement } from "react"
import { createSliderController } from "@ui-sdk/react/slider"
import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { Slider } from "./bases/ui-sdk/ui/slider"

describe("Vega Slider", () => {
  it.each([
    { props: {}, expected: [0] },
    { props: { defaultValue: 42 }, expected: [42] },
    { props: { defaultValue: [25, 50] }, expected: [25, 50] },
    { props: { value: [10, 20, 70] }, expected: [10, 20, 70] },
    { props: { value: 35 }, expected: [35] },
  ])("renders one range input per value for $props", ({ props, expected }) => {
    const html = renderToStaticMarkup(createElement(Slider, props))
    const values = Array.from(
      html.matchAll(/<input\b[^>]*\btype="range"[^>]*\bvalue="([^"]+)"/g),
      ([, value]) => Number(value)
    )
    expect(values).toEqual(expected)
  })

  it("keeps each thumb attached to its value when a controller changes the range", () => {
    const controller = createSliderController<number[]>()
    const container = document.createElement("div")
    const root = createRoot(container)
    try {
      flushSync(() => {
        root.render(
          createElement(Slider, { defaultValue: [20, 80], controller })
        )
      })
      for (const values of [[15, 25, 50], [60]]) {
        flushSync(() => {
          controller.setValue(values)
        })
        const inputs = container.querySelectorAll<HTMLInputElement>(
          'input[type="range"]'
        )
        expect(Array.from(inputs, (input) => input.valueAsNumber)).toEqual(
          values
        )
      }
    } finally {
      root.unmount()
    }
  })
})
