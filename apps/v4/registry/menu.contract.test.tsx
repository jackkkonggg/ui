// @vitest-environment jsdom

import type * as React from "react"
import { act } from "react"
import type { Conforms, Expect } from "@jackkkonggg/vega-ui/conformance"
import type {
  ContextMenuTriggerProps,
  MenuCheckboxItemProps,
  MenuContentProps,
  MenuFixture,
  MenuGroupProps,
  MenuItemProps,
  MenuLabelProps,
  MenuNode,
  MenuRadioGroupProps,
  MenuRadioItemProps,
  MenuRootProps,
  MenuSeparatorProps,
  MenuShortcutProps,
  MenuSubContentProps,
  MenuSubProps,
  MenuSubTriggerProps,
  MenuTriggerProps,
  MenubarProps,
} from "@jackkkonggg/vega-ui/menu"
import {
  menuFixtures,
  menuKeyCases,
} from "@jackkkonggg/vega-ui/menu/contract-cases"
import { describe, expect, it } from "vitest"

import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "./bases/ui-sdk/ui/context-menu"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  type DropdownMenuGroup,
  DropdownMenuItem,
  type DropdownMenuLabel,
  type DropdownMenuRadioGroup,
  type DropdownMenuRadioItem,
  type DropdownMenuSeparator,
  type DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./bases/ui-sdk/ui/dropdown-menu"
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "./bases/ui-sdk/ui/menubar"
import { installContractHarness, replayMenuOnWeb } from "./contract-harness"

type Props<T> = T extends React.JSXElementConstructor<infer P> ? P : never

export type WebMenuMeetsContract = [
  Expect<Conforms<Props<typeof DropdownMenu>, MenuRootProps>>,
  Expect<Conforms<Props<typeof DropdownMenuTrigger>, MenuTriggerProps>>,
  Expect<Conforms<Props<typeof DropdownMenuContent>, MenuContentProps>>,
  Expect<Conforms<Props<typeof DropdownMenuItem>, MenuItemProps>>,
  Expect<
    Conforms<Props<typeof DropdownMenuCheckboxItem>, MenuCheckboxItemProps>
  >,
  Expect<Conforms<Props<typeof DropdownMenuRadioGroup>, MenuRadioGroupProps>>,
  Expect<Conforms<Props<typeof DropdownMenuRadioItem>, MenuRadioItemProps>>,
  Expect<Conforms<Props<typeof DropdownMenuSub>, MenuSubProps>>,
  Expect<Conforms<Props<typeof DropdownMenuSubTrigger>, MenuSubTriggerProps>>,
  Expect<Conforms<Props<typeof DropdownMenuSubContent>, MenuSubContentProps>>,
  Expect<Conforms<Props<typeof DropdownMenuGroup>, MenuGroupProps>>,
  Expect<Conforms<Props<typeof DropdownMenuLabel>, MenuLabelProps>>,
  Expect<Conforms<Props<typeof DropdownMenuSeparator>, MenuSeparatorProps>>,
  Expect<Conforms<Props<typeof DropdownMenuShortcut>, MenuShortcutProps>>,
  Expect<Conforms<Props<typeof ContextMenu>, MenuRootProps>>,
  Expect<Conforms<Props<typeof ContextMenuTrigger>, ContextMenuTriggerProps>>,
  Expect<Conforms<Props<typeof ContextMenuContent>, MenuContentProps>>,
  Expect<Conforms<Props<typeof ContextMenuItem>, MenuItemProps>>,
  Expect<Conforms<Props<typeof Menubar>, MenubarProps>>,
  Expect<Conforms<Props<typeof MenubarMenu>, MenuRootProps>>,
  Expect<Conforms<Props<typeof MenubarTrigger>, MenuTriggerProps>>,
  Expect<Conforms<Props<typeof MenubarContent>, MenuContentProps>>,
  Expect<Conforms<Props<typeof MenubarItem>, MenuItemProps>>,
]

installContractHarness()

type Parts = {
  Root: React.ElementType
  Trigger: React.ElementType
  Content: React.ElementType
  Item: React.ElementType
  CheckboxItem: React.ElementType
  Sub: React.ElementType
  SubTrigger: React.ElementType
  SubContent: React.ElementType
}

const dropdownParts: Parts = {
  Root: DropdownMenu,
  Trigger: DropdownMenuTrigger,
  Content: DropdownMenuContent,
  Item: DropdownMenuItem,
  CheckboxItem: DropdownMenuCheckboxItem,
  Sub: DropdownMenuSub,
  SubTrigger: DropdownMenuSubTrigger,
  SubContent: DropdownMenuSubContent,
}

const menubarParts: Parts = {
  Root: MenubarMenu,
  Trigger: MenubarTrigger,
  Content: MenubarContent,
  Item: MenubarItem,
  CheckboxItem: MenubarCheckboxItem,
  Sub: MenubarSub,
  SubTrigger: MenubarSubTrigger,
  SubContent: MenubarSubContent,
}

const contextParts: Parts = {
  Root: ContextMenu,
  Trigger: ContextMenuTrigger,
  Content: ContextMenuContent,
  Item: ContextMenuItem,
  CheckboxItem: ContextMenuCheckboxItem,
  Sub: ContextMenuSub,
  SubTrigger: ContextMenuSubTrigger,
  SubContent: ContextMenuSubContent,
}

function items(parts: Parts, nodes: readonly MenuNode[]): React.ReactNode {
  return nodes.map((node) =>
    node.items ? (
      <parts.Sub key={node.value}>
        <parts.SubTrigger aria-label={node.label} disabled={node.disabled}>
          {node.label}
        </parts.SubTrigger>
        <parts.SubContent>{items(parts, node.items)}</parts.SubContent>
      </parts.Sub>
    ) : node.kind === "checkbox" ? (
      <parts.CheckboxItem
        key={node.value}
        aria-label={node.label}
        disabled={node.disabled}
      >
        {node.label}
      </parts.CheckboxItem>
    ) : (
      <parts.Item
        key={node.value}
        aria-label={node.label}
        disabled={node.disabled}
      >
        {node.label}
      </parts.Item>
    )
  )
}

function render(fixture: MenuFixture, parts: Parts, dir: "ltr" | "rtl") {
  const menus = fixture.menus.map((menu) => (
    <parts.Root key={menu.trigger} dir={dir}>
      <parts.Trigger aria-label={menu.trigger} disabled={menu.disabled}>
        {menu.trigger}
      </parts.Trigger>
      <parts.Content>{items(parts, menu.items)}</parts.Content>
    </parts.Root>
  ))
  return fixture.bar ? <Menubar dir={dir}>{menus}</Menubar> : menus
}

describe("web menus meet the menu keyboard contract", () => {
  it.each(menuKeyCases)("$fixture: $name", async (c) => {
    const parts = c.fixture === "menubar" ? menubarParts : dropdownParts
    const outcome = await replayMenuOnWeb(
      c,
      render(menuFixtures[c.fixture], parts, c.direction ?? "ltr")
    )
    expect({ focused: outcome.focused, open: outcome.open }).toEqual({
      focused: c.focused,
      open: c.open,
    })
    if (c.checked) expect(outcome.checked).toEqual(c.checked)
  })
})

// A context menu opens from the `contextmenu` event, which browsers also fire for Shift+F10 and the context menu key,
// and then follows the same keys as a dropdown. Its trigger is a focusable region, and focus returns to it on close.
const contextCases = menuKeyCases.filter(
  (c) => c.fixture === "dropdown" && c.keys[0] === "ArrowDown"
)

describe("web ContextMenu meets the menu keyboard contract once open", () => {
  it.each(contextCases)("$name", async (c) => {
    const fixture = menuFixtures.dropdown
    const menu = fixture.menus[0]
    const ui = (
      <ContextMenu>
        <ContextMenuTrigger>
          <button type="button" aria-label={menu.trigger}>
            {menu.trigger}
          </button>
        </ContextMenuTrigger>
        <ContextMenuContent>
          {items(contextParts, menu.items)}
        </ContextMenuContent>
      </ContextMenu>
    )
    const outcome = await replayMenuOnWeb(c, ui, (trigger) =>
      act(() => {
        trigger.dispatchEvent(
          new MouseEvent("contextmenu", {
            bubbles: true,
            cancelable: true,
            // A keyboard-generated contextmenu event has the primary button and opens at the first item.
            button: 0,
          })
        )
      })
    )
    // Tab closes a context menu without returning focus to its region; the browser's Tab move decides where it goes.
    if (c.keys.at(-1) === "Tab") expect(outcome.open).toBe(0)
    else
      expect({ focused: outcome.focused, open: outcome.open }).toEqual({
        focused: c.focused,
        open: c.open,
      })
  })
})
