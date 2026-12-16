import type { ReactNode } from "react"
import { act } from "react"
import type {
  ActivationCase,
  ActivationState,
} from "@jackkkonggg/vega-ui/activation"
import type { ListStepInput } from "@jackkkonggg/vega-ui/listbox"
import type { MenuKeyCase, MenuOutcome } from "@jackkkonggg/vega-ui/menu"
import type { RovingKeyCase } from "@jackkkonggg/vega-ui/roving"
import { createRoot } from "react-dom/client"
import { afterAll, afterEach, beforeAll, vi } from "vitest"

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
  // Menus scroll the highlighted item into view, and the registry asks whether the viewport is phone sized.
  Element.prototype.scrollIntoView ??= () => {}
  window.matchMedia ??= ((media: string) => ({
    matches: false,
    media,
    onchange: null,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia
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

/**
 * Renders a menu fixture, focuses its first trigger (labelled by `aria-label`), plays the case's keys and pauses, and
 * reports the focused element's label, how many menus are open and which items are checked. Pauses run on fake
 * timers, so typeahead timing is exact. `open` replaces the first key when the menu opens another way, as a context
 * menu does from the `contextmenu` event.
 */
export async function replayMenuOnWeb(
  c: MenuKeyCase,
  ui: ReactNode,
  open?: (trigger: HTMLElement) => void
): Promise<MenuOutcome> {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] })
  // Menus render in a portal on the body, so they take their direction from the document, as an app sets it.
  document.documentElement.dir = c.direction ?? "ltr"
  const host = document.body.appendChild(document.createElement("div"))
  const root = createRoot(host)
  cleanup = () => {
    act(() => root.unmount())
    host.remove()
    document.documentElement.removeAttribute("dir")
    vi.useRealTimers()
    cleanup = undefined
  }
  await act(async () => root.render(<div dir={c.direction ?? "ltr"}>{ui}</div>))
  const trigger = host.querySelector<HTMLElement>("[aria-label]")
  if (!trigger) throw new Error("No labelled trigger")
  await act(async () => trigger.focus())
  const keys = [...c.keys]
  if (open) {
    keys.shift()
    await act(async () => open(trigger))
  }
  for (const step of keys) {
    await act(async () => {
      if (typeof step !== "string") {
        vi.advanceTimersByTime(step.wait)
        return
      }
      const target = document.activeElement as HTMLElement
      const press = (type: string) =>
        target.dispatchEvent(
          new KeyboardEvent(type, {
            key: step,
            bubbles: true,
            cancelable: true,
          })
        )
      const down = press("keydown")
      const button = target instanceof HTMLButtonElement && !target.disabled
      if (button && down && step === "Enter") target.click()
      const up = press("keyup")
      if (button && down && up && step === " ") target.click()
    })
  }
  return {
    focused: document.activeElement?.getAttribute("aria-label") ?? "",
    open: document.querySelectorAll('[role="menu"]').length,
    checked: [...document.querySelectorAll('[aria-checked="true"]')]
      .map((el) => el.getAttribute("aria-label") ?? "")
      .sort(),
  }
}

/**
 * Renders `ui`, focuses the element matching `focus`, and plays `steps` on whatever holds focus: keys (with the
 * browser's `<button>` activation, as `replayMenuOnWeb` does), text typed into the focused field one character at a
 * time, and pauses on fake timers. Read the outcome from the DOM and your callbacks afterwards; the next test's
 * cleanup unmounts.
 */
export async function replayStepsOnWeb(
  ui: ReactNode,
  focus: string,
  steps: readonly ListStepInput[]
): Promise<HTMLElement> {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] })
  const host = document.body.appendChild(document.createElement("div"))
  const root = createRoot(host)
  cleanup = () => {
    act(() => root.unmount())
    host.remove()
    vi.useRealTimers()
    cleanup = undefined
  }
  await act(async () => root.render(ui))
  const start = host.querySelector<HTMLElement>(focus)
  if (!start) throw new Error(`Nothing matches ${focus}`)
  await act(async () => start.focus())
  const setValue = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value"
  )!.set!
  for (const step of steps) {
    await act(async () => {
      const target = document.activeElement as HTMLElement
      if (typeof step !== "string") {
        if ("wait" in step) return void vi.advanceTimersByTime(step.wait)
        for (const char of step.type) {
          const field = document.activeElement as HTMLInputElement
          setValue.call(field, field.value + char)
          field.dispatchEvent(
            new InputEvent("input", {
              bubbles: true,
              data: char,
              inputType: "insertText",
            })
          )
        }
        return
      }
      const press = (type: string) =>
        target.dispatchEvent(
          new KeyboardEvent(type, {
            key: step,
            bubbles: true,
            cancelable: true,
          })
        )
      const down = press("keydown")
      const button = target instanceof HTMLButtonElement && !target.disabled
      if (button && down && step === "Enter") target.click()
      const up = press("keyup")
      if (button && down && up && step === " ") target.click()
    })
  }
  return host
}
