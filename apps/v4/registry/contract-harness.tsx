import type { ReactNode } from "react"
import { act } from "react"
import type { RovingKeyCase } from "@jackkkonggg/vega-ui/roving"
import { createRoot } from "react-dom/client"
import { afterAll, afterEach, beforeAll } from "vitest"

/**
 * Runs shared keyboard contract cases against a real web component in jsdom. Call `installContractHarness()` once at
 * the top of a `@vitest-environment jsdom` test file. Items must carry `aria-label={value}` so the harness can name
 * them.
 */
export function installContractHarness() {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  // jsdom computes no `direction` from `dir`, and ui-sdk reads the computed value, as a browser would provide it.
  const computedStyle = window.getComputedStyle
  beforeAll(() => {
    window.getComputedStyle = ((element: Element, pseudo?: string | null) => {
      const style = computedStyle(element, pseudo)
      const direction = element.closest("[dir]")?.getAttribute("dir") ?? "ltr"
      return new Proxy(style, {
        get: (target, property) =>
          property === "direction" ? direction : Reflect.get(target, property),
      })
    }) as typeof window.getComputedStyle
  })
  afterAll(() => {
    window.getComputedStyle = computedStyle
  })
  // jsdom has no Web Animations API; ui-sdk waits on exit animations, which a browser without any reports as none.
  Element.prototype.getAnimations ??= () => []
  afterEach(() => cleanup?.())
}

let cleanup: (() => void) | undefined

/**
 * Renders `ui` inside the case's direction, focuses the `start` item, presses the case's keys and reports the focused
 * item and the item matching `selectedSelector`.
 */
export async function replayOnWeb(
  c: RovingKeyCase,
  ui: ReactNode,
  selectedSelector: string
): Promise<{
  focused: string | null | undefined
  selected: string | null | undefined
}> {
  const host = document.body.appendChild(document.createElement("div"))
  const root = createRoot(host)
  cleanup = () => {
    act(() => root.unmount())
    host.remove()
    cleanup = undefined
  }
  await act(async () => root.render(<div dir={c.direction ?? "ltr"}>{ui}</div>))
  const start = host.querySelector<HTMLElement>(`[aria-label="${c.start}"]`)
  if (!start) throw new Error(`No item labelled ${c.start}`)
  await act(async () => start.focus())
  for (const key of c.keys) {
    await act(async () => {
      document.activeElement!.dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true })
      )
    })
  }
  return {
    focused: document.activeElement?.getAttribute("aria-label"),
    selected: host.querySelector(selectedSelector)?.getAttribute("aria-label"),
  }
}
