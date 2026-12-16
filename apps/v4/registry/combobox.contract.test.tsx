// @vitest-environment jsdom

import type * as React from "react"
import type {
  ComboboxContentProps,
  ComboboxEmptyProps,
  ComboboxGroupProps,
  ComboboxInputProps,
  ComboboxItemProps,
  ComboboxLabelProps,
  ComboboxListProps,
  ComboboxRootProps,
  ComboboxSeparatorProps,
} from "@jackkkonggg/vega-ui/combobox"
import {
  comboboxFixtures,
  comboboxKeyCases,
} from "@jackkkonggg/vega-ui/combobox/contract-cases"
import type { Conforms, Expect } from "@jackkkonggg/vega-ui/conformance"
import { describe, expect, it } from "vitest"

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  type ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  type ComboboxLabel,
  ComboboxList,
  type ComboboxSeparator,
} from "./bases/ui-sdk/ui/combobox"
import { installContractHarness, replayStepsOnWeb } from "./contract-harness"

type Props<T> = T extends React.JSXElementConstructor<infer P> ? P : never

export type WebComboboxMeetsContract = [
  Expect<Conforms<Props<typeof Combobox<string>>, ComboboxRootProps>>,
  Expect<Conforms<Props<typeof ComboboxInput>, ComboboxInputProps>>,
  Expect<Conforms<Props<typeof ComboboxContent>, ComboboxContentProps>>,
  Expect<Conforms<Props<typeof ComboboxList>, ComboboxListProps>>,
  Expect<Conforms<Props<typeof ComboboxItem>, ComboboxItemProps>>,
  Expect<Conforms<Props<typeof ComboboxEmpty>, ComboboxEmptyProps>>,
  Expect<Conforms<Props<typeof ComboboxGroup>, ComboboxGroupProps>>,
  Expect<Conforms<Props<typeof ComboboxLabel>, ComboboxLabelProps>>,
  Expect<Conforms<Props<typeof ComboboxSeparator>, ComboboxSeparatorProps>>,
]

installContractHarness()

describe("web Combobox meets the Combobox keyboard contract", () => {
  it.each(comboboxKeyCases)("$name", async (c) => {
    const options = comboboxFixtures[c.fixture]
    const disabled = new Set(
      options.filter((option) => option.disabled).map((option) => option.value)
    )
    const changes: (string | null)[] = []
    await replayStepsOnWeb(
      <Combobox
        items={options.map((option) => option.value)}
        defaultValue={c.value ?? null}
        filter={c.filter}
        autoHighlight={c.autoHighlight}
        onValueChange={(value) => changes.push(value)}
      >
        <ComboboxInput aria-label="field" placeholder="Pick one" />
        <ComboboxContent>
          <ComboboxEmpty>No items found.</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem
                key={item}
                value={item}
                disabled={disabled.has(item)}
                aria-label={item}
              >
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
      'input[aria-label="field"]',
      c.steps
    )
    const field = document.querySelector<HTMLInputElement>(
      'input[aria-label="field"]'
    )!
    const open = field.getAttribute("aria-expanded") === "true"
    expect({
      open,
      highlighted: open
        ? (document
            .querySelector("[data-highlighted]")
            ?.getAttribute("aria-label") ?? undefined)
        : undefined,
      selected: changes.length ? changes.at(-1) : (c.value ?? null),
      query: field.value,
    }).toEqual({
      open: c.open,
      highlighted: c.highlighted,
      selected: c.selected,
      query: c.query,
    })
    if (c.shown)
      expect(
        [...document.querySelectorAll('[role="option"]')].map((option) =>
          option.getAttribute("aria-label")
        )
      ).toEqual(c.shown)
  })
})
