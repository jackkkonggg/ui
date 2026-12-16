// @vitest-environment jsdom

import { toggleGroupKeyCases } from "@jackkkonggg/vega-ui/toggle-group/contract-cases"
import { describe, expect, it } from "vitest"

import { ToggleGroup, ToggleGroupItem } from "./bases/ui-sdk/ui/toggle-group"
import { installContractHarness, replayOnWeb } from "./contract-harness"

installContractHarness()

describe("web ToggleGroup meets the ToggleGroup keyboard contract", () => {
  it.each(toggleGroupKeyCases)("$name", async (c) => {
    const result = await replayOnWeb(
      c,
      <ToggleGroup
        defaultValue={[c.start]}
        orientation={c.orientation}
        aria-label="Contract"
      >
        {c.items.map((item) => (
          <ToggleGroupItem
            key={item.value}
            value={item.value}
            disabled={item.disabled}
            aria-label={item.value}
          >
            {item.value}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>,
      '[aria-pressed="true"]'
    )
    expect(result).toEqual({ focused: c.focused, selected: c.selected })
  })
})
