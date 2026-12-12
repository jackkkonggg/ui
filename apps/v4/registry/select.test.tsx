// @vitest-environment jsdom

import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import { expect, it } from "vitest"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./bases/ui-sdk/ui/select"

it.each([
  ["the default below-trigger menu", undefined, "false"],
  ["explicit selected-item alignment", true, "true"],
] as const)(
  "renders %s with a preselected value",
  (_, alignItemWithTrigger, expected) => {
    const host = document.body.appendChild(document.createElement("div"))
    const root = createRoot(host)
    try {
      flushSync(() =>
        root.render(
          <Select defaultOpen defaultValue="banana" items={["apple", "banana"]}>
            <SelectTrigger aria-label="Fruit">
              <SelectValue />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={alignItemWithTrigger}>
              <SelectItem value="apple">Apple</SelectItem>
              <SelectItem value="banana">Banana</SelectItem>
            </SelectContent>
          </Select>
        )
      )
      const menu = document.querySelector('[role="listbox"]')!
      expect(menu.getAttribute("data-align-trigger")).toBe(expected)
      expect(menu.querySelector('[aria-selected="true"]')?.textContent).toBe(
        "Banana"
      )
    } finally {
      root.unmount()
      host.remove()
    }
  }
)

it("preserves non-string option content inside the selected item", () => {
  const host = document.body.appendChild(document.createElement("div"))
  const root = createRoot(host)
  try {
    flushSync(() =>
      root.render(
        <Select defaultOpen defaultValue="reports" items={["reports"]}>
          <SelectTrigger aria-label="Folder">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="reports">
              <strong>Reports</strong> ({3})
            </SelectItem>
          </SelectContent>
        </Select>
      )
    )
    const item = document.querySelector('[role="option"][aria-selected="true"]')
    expect(item?.querySelector("strong")?.textContent).toBe("Reports")
    expect(item?.textContent).toBe("Reports (3)")
  } finally {
    root.unmount()
    host.remove()
  }
})
