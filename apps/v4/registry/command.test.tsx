// @vitest-environment jsdom

import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import { expect, it, vi } from "vitest"

import { Command, CommandItem, CommandList } from "./bases/ui-sdk/ui/command"

it("lets a touch reach the command click while a mouse press keeps input focus", () => {
  const host = document.createElement("div")
  const root = createRoot(host)
  const select = vi.fn()
  const itemDown = vi.fn()
  const listDown = vi.fn()
  try {
    flushSync(() => {
      root.render(
        <Command>
          <CommandList onPointerDown={listDown}>
            <CommandItem
              value="settings"
              onSelect={select}
              onPointerDown={itemDown}
              render={<button type="button" />}
            >
              Settings
            </CommandItem>
          </CommandList>
        </Command>
      )
    })
    const item = host.querySelector<HTMLButtonElement>("button[role=option]")!
    for (const pointerType of ["touch", "mouse"]) {
      const down = new MouseEvent("pointerdown", {
        bubbles: true,
        cancelable: true,
      })
      Object.defineProperty(down, "pointerType", { value: pointerType })
      item.dispatchEvent(down)
      expect(down.defaultPrevented).toBe(pointerType === "mouse")
    }
    // The SDK skips a bubbled mouse handler when the item's handler has cancelled it.
    expect(itemDown).toHaveBeenCalledTimes(2)
    expect(
      listDown.mock.calls.filter(([event]) => event.pointerType === "touch")
    ).toHaveLength(1)
    expect(select).not.toHaveBeenCalled()
    item.click()
    expect(select).toHaveBeenCalledTimes(1)
  } finally {
    root.unmount()
  }
})
