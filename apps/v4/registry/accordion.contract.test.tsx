// @vitest-environment jsdom

import type * as React from "react"
import { act } from "react"
import type {
  AccordionContentProps,
  AccordionItemProps,
  AccordionRootProps,
  AccordionTriggerProps,
} from "@jackkkonggg/vega-ui/accordion"
import { accordionItems } from "@jackkkonggg/vega-ui/accordion"
import { accordionKeyCases } from "@jackkkonggg/vega-ui/accordion/contract-cases"
import type {
  CollapsibleContentProps,
  CollapsibleRootProps,
  CollapsibleTriggerProps,
} from "@jackkkonggg/vega-ui/collapsible"
import { collapsibleKeyCases } from "@jackkkonggg/vega-ui/collapsible/contract-cases"
import type { Conforms, Expect } from "@jackkkonggg/vega-ui/conformance"
import { describe, expect, it } from "vitest"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./bases/ui-sdk/ui/accordion"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "./bases/ui-sdk/ui/collapsible"
import {
  installContractHarness,
  mountOnWeb,
  pressKeyOnWeb,
} from "./contract-harness"

type Props<T> = T extends React.JSXElementConstructor<infer P> ? P : never

export type WebDisclosuresMeetContract = [
  Expect<Conforms<Props<typeof Accordion>, AccordionRootProps>>,
  Expect<Conforms<Props<typeof AccordionItem>, AccordionItemProps>>,
  Expect<Conforms<Props<typeof AccordionTrigger>, AccordionTriggerProps>>,
  Expect<Conforms<Props<typeof AccordionContent>, AccordionContentProps>>,
  Expect<Conforms<Props<typeof Collapsible>, CollapsibleRootProps>>,
  Expect<Conforms<Props<typeof CollapsibleTrigger>, CollapsibleTriggerProps>>,
  Expect<Conforms<Props<typeof CollapsibleContent>, CollapsibleContentProps>>,
]

installContractHarness()

const focusedLabel = () => document.activeElement?.getAttribute("aria-label")

describe("web Accordion meets the Accordion keyboard contract", () => {
  it.each(accordionKeyCases)("$name", async (c) => {
    const changes: string[][] = []
    const host = await mountOnWeb(
      <Accordion
        defaultValue={[...c.value]}
        multiple={c.options?.multiple}
        collapsible={c.options?.collapsible}
        onValueChange={(value) => changes.push(value)}
      >
        {accordionItems.map((item) => (
          <AccordionItem
            key={item}
            value={item}
            disabled={c.disabled?.includes(item)}
          >
            <AccordionTrigger aria-label={item}>{item}</AccordionTrigger>
            <AccordionContent>{item} panel</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    )
    const trigger = (item: string) =>
      host.querySelector<HTMLElement>(`[aria-label="${item}"]`)!
    for (const { item, key } of c.presses) {
      await act(async () => trigger(item).focus())
      await pressKeyOnWeb(key)
    }
    const open = accordionItems.filter(
      (item) => trigger(item).getAttribute("aria-expanded") === "true"
    )
    expect({ value: open, changes, focused: focusedLabel() }).toEqual({
      value: c.expected,
      changes: c.changes,
      focused: c.focused,
    })
  })
})

describe("web Collapsible meets the Collapsible keyboard contract", () => {
  it.each(collapsibleKeyCases)("$name", async (c) => {
    const changes: boolean[] = []
    const host = await mountOnWeb(
      <Collapsible
        defaultOpen={c.open}
        disabled={c.disabled}
        onOpenChange={(open) => changes.push(open)}
      >
        <CollapsibleTrigger aria-label="trigger">Details</CollapsibleTrigger>
        <CollapsibleContent>Panel</CollapsibleContent>
      </Collapsible>
    )
    const trigger = host.querySelector<HTMLElement>('[aria-label="trigger"]')!
    await act(async () => trigger.focus())
    expect(focusedLabel()).toBe("trigger")
    for (const key of c.keys) await pressKeyOnWeb(key)
    expect({
      open: trigger.getAttribute("aria-expanded") === "true",
      changes,
    }).toEqual({ open: c.expected, changes: c.changes })
  })
})
