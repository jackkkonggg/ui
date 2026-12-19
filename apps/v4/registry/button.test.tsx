// @vitest-environment jsdom

import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import { renderToStaticMarkup } from "react-dom/server"
import { expect, it, vi } from "vitest"

import { Button, buttonContent } from "./bases/ui-sdk/ui/button"
import { SplitButton } from "./bases/ui-sdk/ui/button-group"

it.each(["Play", "Resume"])(
  "reserves every label on the server while showing just %s and one icon",
  (value) => {
    const host = document.createElement("div")
    const labelSet = {
      value,
      labels: ["Play", "Resume", "Resume"],
      icon: <svg id="play-icon" />,
    }
    host.innerHTML = renderToStaticMarkup(
      <Button labelSet={labelSet}>
        <progress value={0.5} />
      </Button>
    )
    expect(host.textContent).toBe(value)
    expect(host.querySelectorAll("#play-icon")).toHaveLength(1)
    expect(host.querySelector("progress")?.value).toBe(0.5)
    const alternatives = host.querySelectorAll("[data-label]")
    expect(alternatives).toHaveLength(1)
    expect(alternatives[0].getAttribute("data-label")).toBe(
      value === "Play" ? "Resume" : "Play"
    )
    const placeholder = renderToStaticMarkup(buttonContent({ labelSet }))
    expect(host.querySelector("[data-action-label]")?.outerHTML).toBe(
      placeholder
    )
  }
)

it("keeps the primary action mounted when a wrapped menu trigger appears", () => {
  const host = document.body.appendChild(document.createElement("div"))
  const root = createRoot(host)
  const primary = vi.fn()
  const menu = vi.fn()
  const render = (hasMenu: boolean) =>
    flushSync(() => {
      root.render(
        <SplitButton
          trigger={
            hasMenu && (
              <span>
                <Button onClick={menu}>Options</Button>
              </span>
            )
          }
        >
          <Button onClick={primary}>Save</Button>
        </SplitButton>
      )
    })
  try {
    render(false)
    expect(host.querySelector("[data-slot=split-button-trigger]")).toBeNull()
    const action = host.querySelector("button")!
    action.focus()
    render(true)
    expect(document.activeElement).toBe(action)
    host.querySelectorAll("button")[1].click()
    expect(menu).toHaveBeenCalledOnce()
    expect(primary).not.toHaveBeenCalled()
    render(false)
    action.click()
    expect(primary).toHaveBeenCalledOnce()
  } finally {
    root.unmount()
    host.remove()
  }
})
