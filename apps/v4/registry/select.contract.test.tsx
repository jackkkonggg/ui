// @vitest-environment jsdom

import type * as React from "react"
import type { Conforms, Expect } from "@jackkkonggg/vega-ui/conformance"
import type {
  SelectContentProps,
  SelectGroupProps,
  SelectItemProps,
  SelectLabelProps,
  SelectRootProps,
  SelectSeparatorProps,
  SelectTriggerProps,
  SelectValueProps,
} from "@jackkkonggg/vega-ui/select"
import {
  selectFixtures,
  selectKeyCases,
} from "@jackkkonggg/vega-ui/select/contract-cases"
import { describe, expect, it } from "vitest"

import {
  Select,
  SelectContent,
  type SelectGroup,
  SelectItem,
  type SelectLabel,
  type SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "./bases/ui-sdk/ui/select"
import { installContractHarness, replayStepsOnWeb } from "./contract-harness"

type Props<T> = T extends React.JSXElementConstructor<infer P> ? P : never

export type WebSelectMeetsContract = [
  Expect<Conforms<Props<typeof Select<string>>, SelectRootProps>>,
  Expect<Conforms<Props<typeof SelectTrigger>, SelectTriggerProps>>,
  Expect<Conforms<Props<typeof SelectValue>, SelectValueProps>>,
  Expect<Conforms<Props<typeof SelectContent>, SelectContentProps>>,
  Expect<Conforms<Props<typeof SelectItem>, SelectItemProps>>,
  Expect<Conforms<Props<typeof SelectGroup>, SelectGroupProps>>,
  Expect<Conforms<Props<typeof SelectLabel>, SelectLabelProps>>,
  Expect<Conforms<Props<typeof SelectSeparator>, SelectSeparatorProps>>,
]

installContractHarness()

describe("web Select meets the Select keyboard contract", () => {
  it.each(selectKeyCases)("$name", async (c) => {
    const options = selectFixtures[c.fixture]
    const changes: (string | null)[] = []
    await replayStepsOnWeb(
      <Select
        items={options.map(({ value, label }) => ({ value, label }))}
        defaultValue={c.value ?? null}
        onValueChange={(value) => changes.push(value)}
      >
        <SelectTrigger aria-label="trigger">
          <SelectValue placeholder="Pick one" />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              disabled={option.disabled}
              aria-label={option.value}
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>,
      '[aria-label="trigger"]',
      c.steps
    )
    const trigger = document.querySelector('[aria-label="trigger"]')!
    const open = trigger.getAttribute("aria-expanded") === "true"
    expect({
      open,
      highlighted: open
        ? (document
            .querySelector("[data-highlighted]")
            ?.getAttribute("aria-label") ?? undefined)
        : undefined,
      value: changes.length ? changes.at(-1) : (c.value ?? null),
    }).toEqual({
      open: c.open,
      highlighted: c.open ? c.highlighted : undefined,
      value: c.selected,
    })
  })
})
