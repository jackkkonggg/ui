// @vitest-environment jsdom

import type * as React from "react"
import type {
  CommandDialogProps,
  CommandEmptyProps,
  CommandGroupProps,
  CommandInputProps,
  CommandItemProps,
  CommandListProps,
  CommandRootProps,
  CommandSeparatorProps,
  CommandShortcutProps,
} from "@jackkkonggg/vega-ui/command"
import {
  commandFixtures,
  commandKeyCases,
} from "@jackkkonggg/vega-ui/command/contract-cases"
import type { Conforms, Expect } from "@jackkkonggg/vega-ui/conformance"
import { describe, expect, it } from "vitest"

import {
  Command,
  type CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  type CommandSeparator,
  type CommandShortcut,
} from "./bases/ui-sdk/ui/command"
import { installContractHarness, replayStepsOnWeb } from "./contract-harness"

type Props<T> = T extends React.JSXElementConstructor<infer P> ? P : never

export type WebCommandMeetsContract = [
  Expect<Conforms<Props<typeof Command>, CommandRootProps>>,
  Expect<Conforms<Props<typeof CommandInput>, CommandInputProps>>,
  Expect<Conforms<Props<typeof CommandList>, CommandListProps>>,
  Expect<Conforms<Props<typeof CommandEmpty>, CommandEmptyProps>>,
  Expect<Conforms<Props<typeof CommandGroup>, CommandGroupProps>>,
  Expect<Conforms<Props<typeof CommandItem>, CommandItemProps>>,
  Expect<Conforms<Props<typeof CommandSeparator>, CommandSeparatorProps>>,
  Expect<Conforms<Props<typeof CommandShortcut>, CommandShortcutProps>>,
  Expect<Conforms<Props<typeof CommandDialog>, CommandDialogProps>>,
]

installContractHarness()

const visible = (element: Element) => !element.closest("[hidden]")

describe("web Command meets the Command keyboard contract", () => {
  it.each(commandKeyCases)("$name", async (c) => {
    const options = commandFixtures[c.fixture]
    const groups = [...new Set(options.map((option) => option.group))]
    const ran: string[] = []
    await replayStepsOnWeb(
      <Command>
        <CommandInput placeholder="Search" />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          {groups.map((group) => (
            <CommandGroup key={group} heading={group}>
              {options
                .filter((option) => option.group === group)
                .map((option) => (
                  <CommandItem
                    key={option.value}
                    value={option.value}
                    disabled={option.disabled}
                    aria-label={option.value}
                    onSelect={() => ran.push(option.value)}
                  >
                    {option.label}
                  </CommandItem>
                ))}
            </CommandGroup>
          ))}
        </CommandList>
      </Command>,
      "input",
      c.steps
    )
    expect({
      highlighted:
        document
          .querySelector("[data-highlighted]")
          ?.getAttribute("aria-label") ?? undefined,
      query: document.querySelector("input")!.value,
    }).toEqual({ highlighted: c.highlighted, query: c.query })
    if (c.shown)
      expect(
        [...document.querySelectorAll('[role="option"]')]
          .filter(visible)
          .map((option) => option.getAttribute("aria-label"))
      ).toEqual(c.shown)
    if (c.groups)
      expect(
        [...document.querySelectorAll("[cmdk-group-heading]")]
          .filter(visible)
          .map((heading) => heading.textContent)
      ).toEqual(c.groups)
    if (c.ran) expect(ran).toEqual(c.ran)
  })
})
