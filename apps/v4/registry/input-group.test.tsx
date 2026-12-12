// @vitest-environment jsdom

import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import { expect, it } from "vitest"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "./bases/ui-sdk/ui/input-group"

it("keeps focus in an addon's popup and still focuses the group on plain addon clicks", () => {
  const host = document.body.appendChild(document.createElement("div"))
  const root = createRoot(host)
  try {
    flushSync(() =>
      root.render(
        <InputGroup>
          <InputGroupInput aria-label="Address" />
          <InputGroupAddon>
            <span>Search</span>
            <div popover="manual">
              <InputGroupInput aria-label="Filter" />
            </div>
          </InputGroupAddon>
        </InputGroup>
      )
    )
    const filter = host.querySelector<HTMLInputElement>(
      '[aria-label="Filter"]'
    )!
    filter.focus()
    filter.click()
    expect(document.activeElement).toBe(filter)
    host.querySelector("span")!.click()
    expect(document.activeElement).toBe(
      host.querySelector('[aria-label="Address"]')
    )
  } finally {
    root.unmount()
    host.remove()
  }
})
