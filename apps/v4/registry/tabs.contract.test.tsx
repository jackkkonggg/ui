// @vitest-environment jsdom

import type * as React from "react"
import type {
  TabsContentProps,
  TabsListProps,
  TabsProps,
  TabsTriggerProps,
} from "@jackkkonggg/vega-ui/tabs"
import { tabsKeyCases } from "@jackkkonggg/vega-ui/tabs/contract-cases"
import { describe, expect, it } from "vitest"

import {
  Tabs,
  TabsList,
  TabsTrigger,
  type TabsContent,
} from "./bases/ui-sdk/ui/tabs"
import { installContractHarness, replayOnWeb } from "./contract-harness"

// The web host accepts every contract prop with the contract's meaning. ui-sdk types `onValueChange` as receiving
// `string | null`, but only its imperative `select(null)` emits null, and this component never calls it, so the
// callback is checked for receiving strings rather than for exact assignability.
type Accepts<Host, Contract extends Host> = Contract
type WebTabsProps = React.ComponentProps<typeof Tabs>
export type WebTabsMeetsContract = [
  Accepts<
    Omit<WebTabsProps, "onValueChange">,
    Omit<TabsProps, "onValueChange">
  >,
  Accepts<Parameters<NonNullable<WebTabsProps["onValueChange"]>>[0], string>,
  Accepts<React.ComponentProps<typeof TabsList>, TabsListProps>,
  Accepts<React.ComponentProps<typeof TabsTrigger>, TabsTriggerProps>,
  Accepts<React.ComponentProps<typeof TabsContent>, TabsContentProps>,
]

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
