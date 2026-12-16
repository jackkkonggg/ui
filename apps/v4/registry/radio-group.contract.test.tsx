// @vitest-environment jsdom

import { radioGroupKeyCases } from "@jackkkonggg/vega-ui/radio-group/contract-cases"
import { describe, expect, it } from "vitest"

import { RadioGroup, RadioGroupItem } from "./bases/ui-sdk/ui/radio-group"
import { installContractHarness, replayOnWeb } from "./contract-harness"

installContractHarness()

describe("web RadioGroup meets the RadioGroup keyboard contract", () => {
  it.each(radioGroupKeyCases)("$name", async (c) => {
    const result = await replayOnWeb(
      c,
      <RadioGroup defaultValue={c.start} aria-label="Contract">
        {c.items.map((item) => (
          <RadioGroupItem
            key={item.value}
            value={item.value}
            disabled={item.disabled}
            aria-label={item.value}
          />
        ))}
      </RadioGroup>,
      '[role="radio"][aria-checked="true"]'
    )
    expect(result).toEqual({ focused: c.focused, selected: c.selected })
  })
})
