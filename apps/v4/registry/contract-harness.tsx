import type { ReactNode } from "react"
import { act } from "react"
import type {
  ActivationCase,
  ActivationState,
} from "@jackkkonggg/vega-ui/activation"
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

/**
 * Renders a single control labelled `control`, focuses it unless the case is disabled, presses the case's keys on
 * whatever holds focus and reports the control's `aria-checked` or `aria-pressed` state. jsdom doesn't activate
 * buttons from the keyboard, so this does what a browser does for a `<button>`: Enter clicks on keydown and Space
 * clicks on keyup, unless a handler prevented the default.
 */
export async function replayActivationOnWeb(
  c: ActivationCase,
  ui: ReactNode
): Promise<ActivationState | undefined> {
  const host = document.body.appendChild(document.createElement("div"))
  const root = createRoot(host)
  cleanup = () => {
    act(() => root.unmount())
    host.remove()
    cleanup = undefined
  }
  await act(async () => root.render(ui))
  const control = host.querySelector<HTMLElement>('[aria-label="control"]')
  if (!control) throw new Error("No control labelled control")
  if (!c.disabled) await act(async () => control.focus())
  for (const key of c.keys) {
    await act(async () => {
      const target = document.activeElement as HTMLElement
      const press = (type: string) =>
        target.dispatchEvent(
          new KeyboardEvent(type, { key, bubbles: true, cancelable: true })
        )
      const down = press("keydown")
      const button = target instanceof HTMLButtonElement && !target.disabled
      if (button && down && key === "Enter") target.click()
      const up = press("keyup")
      if (button && down && up && key === " ") target.click()
    })
  }
  const state =
    control.getAttribute("aria-checked") ?? control.getAttribute("aria-pressed")
  return state === "mixed"
    ? "indeterminate"
    : state === null
      ? undefined
      : state === "true"
}
