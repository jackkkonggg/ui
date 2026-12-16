// @vitest-environment jsdom

import type * as React from "react"
import { act } from "react"
import type { Conforms, Expect } from "@jackkkonggg/vega-ui/conformance"
import type {
  NavigationMenuContentProps,
  NavigationMenuItemProps,
  NavigationMenuLinkProps,
  NavigationMenuListProps,
  NavigationMenuProps,
  NavigationMenuTriggerProps,
} from "@jackkkonggg/vega-ui/navigation-menu"
import { navigationMenuKeyCases } from "@jackkkonggg/vega-ui/navigation-menu/contract-cases"
import { describe, expect, it } from "vitest"

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "./bases/ui-sdk/ui/navigation-menu"
import {
  installContractHarness,
  mountOnWeb,
  pressKeyOnWeb,
} from "./contract-harness"

type Props<T> = T extends React.JSXElementConstructor<infer P> ? P : never

export type WebNavigationMenuMeetsContract = [
  Expect<Conforms<Props<typeof NavigationMenu>, NavigationMenuProps>>,
  Expect<Conforms<Props<typeof NavigationMenuList>, NavigationMenuListProps>>,
  Expect<Conforms<Props<typeof NavigationMenuItem>, NavigationMenuItemProps>>,
  Expect<
    Conforms<Props<typeof NavigationMenuTrigger>, NavigationMenuTriggerProps>
  >,
  Expect<
    Conforms<Props<typeof NavigationMenuContent>, NavigationMenuContentProps>
  >,
  Expect<Conforms<Props<typeof NavigationMenuLink>, NavigationMenuLinkProps>>,
]

installContractHarness()

describe("web NavigationMenu meets the NavigationMenu keyboard contract", () => {
  it.each(navigationMenuKeyCases)("$name", async (c) => {
    const changes: (string | null)[] = []
    const host = await mountOnWeb(
      <NavigationMenu
        orientation={c.orientation}
        onValueChange={(value) => changes.push(value)}
      >
        <NavigationMenuList>
          {c.entries.map((entry) =>
            entry.kind === "trigger" ? (
              <NavigationMenuItem key={entry.label} value={entry.value}>
                <NavigationMenuTrigger disabled={entry.disabled}>
                  {entry.label}
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <NavigationMenuLink href={`#${entry.value}-1`}>
                    {`${entry.label} overview`}
                  </NavigationMenuLink>
                </NavigationMenuContent>
              </NavigationMenuItem>
            ) : (
              <NavigationMenuItem key={entry.label}>
                <NavigationMenuLink href="#link">
                  {entry.label}
                </NavigationMenuLink>
              </NavigationMenuItem>
            )
          )}
        </NavigationMenuList>
      </NavigationMenu>,
      c.direction
    )
    const start = [...host.querySelectorAll<HTMLElement>("button, a")].find(
      (el) => el.textContent?.trim() === c.start
    )!
    await act(async () => start.focus())
    for (const key of c.keys) await pressKeyOnWeb(key)
    expect(changes).toEqual(c.changes)
    if (c.focused !== undefined)
      expect(document.activeElement?.textContent?.trim()).toBe(c.focused)
  })
})
