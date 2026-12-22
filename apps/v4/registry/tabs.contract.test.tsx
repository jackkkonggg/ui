// @vitest-environment jsdom

import { tabsKeyCases } from "@jackkkonggg/vega-ui/tabs/contract-cases"
import { describe, expect, it } from "vitest"

import { Tabs, TabsList, TabsTrigger } from "./bases/ui-sdk/ui/tabs"
import { installContractHarness, replayOnWeb } from "./contract-harness"

installContractHarness()

describe("web Tabs meets the Tabs keyboard contract", () => {
  it.each(tabsKeyCases)("$name", async (c) => {
    const result = await replayOnWeb(
      c,
      <Tabs defaultValue={c.start} orientation={c.orientation}>
        <TabsList aria-label="Contract">
          {c.items.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              disabled={tab.disabled}
              aria-label={tab.value}
            >
              {tab.value}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>,
      '[role="tab"][aria-selected="true"]'
    )
    expect(result).toEqual({ focused: c.focused, selected: c.selected })
  })
})
