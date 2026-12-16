// @vitest-environment jsdom

import type * as React from "react"
import { act } from "react"
import type { Conforms, Expect } from "@jackkkonggg/vega-ui/conformance"
import type { SliderProps, SliderValue } from "@jackkkonggg/vega-ui/slider"
import { sliderKeyCases } from "@jackkkonggg/vega-ui/slider/contract-cases"
import { describe, expect, it } from "vitest"

import { Slider } from "./bases/ui-sdk/ui/slider"
import {
  installContractHarness,
  mountOnWeb,
  pressKeyOnWeb,
} from "./contract-harness"

type Props<T> = T extends React.JSXElementConstructor<infer P> ? P : never

export type WebSliderMeetsContract = Expect<
  Conforms<Props<typeof Slider>, SliderProps>
>

installContractHarness()

describe("web Slider meets the Slider keyboard contract", () => {
  it.each(sliderKeyCases)("$name", async (c) => {
    const changes: SliderValue[] = []
    const commits: SliderValue[] = []
    const host = await mountOnWeb(
      <Slider
        {...c.props}
        aria-label="slider"
        onValueChange={(value) => changes.push(value)}
        onValueCommit={(value) => commits.push(value)}
      />,
      c.direction
    )
    const thumbs = host.querySelectorAll<HTMLInputElement>(
      'input[type="range"]'
    )
    // A disabled thumb can't take focus, so its keys reach nothing, as in a browser.
    await act(async () => thumbs[c.thumb ?? 0].focus())
    for (const { key, shift } of c.keys) await pressKeyOnWeb(key, { shift })
    expect({ changes, commits }).toEqual({
      changes: c.changes,
      commits: c.commits,
    })
  })
})
