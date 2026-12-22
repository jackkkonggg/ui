import type { ReactNode } from "react"
import { act } from "react"
import type {
  ActivationCase,
  ActivationState,
} from "@jackkkonggg/vega-ui/activation"
import type { ListStepInput } from "@jackkkonggg/vega-ui/listbox"
import type {
  MenuKeyCase,
  MenuOutcome,
} from "@jackkkonggg/vega-ui/menu/contract-cases"
import {
  overlayFixtureClose,
  type OverlayCase,
  type OverlayOutcome,
} from "@jackkkonggg/vega-ui/overlay/contract-cases"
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

/**
 * Renders an overlay fixture between a `before` and an `outside` button, plays the case's steps and reports whether the
 * overlay is open (from `onOpenChange`, which the fixture must call `track` with) and the focused element's label:
 * `"content"` for the overlay itself, `""` for nothing labelled. Pauses run on fake timers.
 *
 * jsdom lays nothing out and moves no focus on Tab, so this stands in for a browser: every element counts as visible,
 * and a Tab that no handler prevented moves focus to the next tabbable element in document order, wrapping.
 */
export async function replayOverlayOnWeb(
  c: OverlayCase,
  fixture: (track: (open: boolean) => void) => ReactNode
): Promise<OverlayOutcome> {
  vi.useFakeTimers({
    toFake: ["setTimeout", "clearTimeout", "Date", "performance"],
  })
  const proto = Element.prototype as Element & { checkVisibility?: unknown }
  const checkVisibility = proto.checkVisibility
  proto.checkVisibility = function (this: Element) {
    return !this.closest("[hidden]")
  }
  const resizeObserver = globalThis.ResizeObserver
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
  const button = (label: string) => {
    const el = document.body.appendChild(document.createElement("button"))
    el.setAttribute("aria-label", label)
    return el
  }
  const before = button("before")
  const host = document.body.appendChild(document.createElement("div"))
  const outside = button("outside")
  const root = createRoot(host)
  cleanup = () => {
    act(() => root.unmount())
    host.remove()
    before.remove()
    outside.remove()
    proto.checkVisibility = checkVisibility
    globalThis.ResizeObserver = resizeObserver
    vi.useRealTimers()
    cleanup = undefined
  }
  let open = false
  await act(async () => root.render(fixture((next) => void (open = next))))
  const find = (label: string) => {
    const el = document.querySelector<HTMLElement>(`[aria-label="${label}"]`)
    if (!el) throw new Error(`No element labelled ${label}`)
    return el
  }
  const press = async (el: Element) => {
    await act(async () => {
      const pointer = { bubbles: true, button: 0, pointerType: "mouse" }
      el.dispatchEvent(new PointerEvent("pointerdown", pointer))
      el.dispatchEvent(new MouseEvent("mousedown", pointer))
      ;(el as HTMLElement).focus?.()
      el.dispatchEvent(new PointerEvent("pointerup", pointer))
      el.dispatchEvent(new MouseEvent("mouseup", pointer))
      el.dispatchEvent(new MouseEvent("click", pointer))
    })
  }
  const tabbables = () =>
    [
      ...document.querySelectorAll<HTMLElement>(
        "a[href],button,input,select,textarea,[tabindex]"
      ),
    ].filter(
      (el) =>
        el.tabIndex >= 0 &&
        !el.closest("[inert]") &&
        !(el as HTMLButtonElement).disabled
    )
  const key = async (name: string, shiftKey = false) => {
    await act(async () => {
      const target = (document.activeElement ?? document.body) as HTMLElement
      const init = { key: name, shiftKey, bubbles: true, cancelable: true }
      const down = target.dispatchEvent(new KeyboardEvent("keydown", init))
      if (name === "Tab" && down) {
        const list = tabbables()
        const index = list.indexOf(target)
        list[(index + (shiftKey ? -1 : 1) + list.length) % list.length]?.focus()
      }
      target.dispatchEvent(new KeyboardEvent("keyup", init))
    })
    await act(async () => vi.advanceTimersByTime(1))
  }
  for (const step of c.steps) {
    if (typeof step !== "string") {
      await act(async () => vi.advanceTimersByTime(step.wait))
      continue
    }
    switch (step) {
      case "trigger-press":
        await press(find("trigger"))
        break
      case "Escape":
        await key("Escape")
        break
      case "Tab":
      case "Shift+Tab":
        await key("Tab", step === "Shift+Tab")
        break
      case "outside-press":
        await press(outside)
        break
      case "backdrop-press": {
        const backdrop = document.querySelector(
          "[data-vega-motion=backdrop],.cn-drawer-overlay"
        )
        if (!backdrop) throw new Error("No backdrop")
        await press(backdrop)
        break
      }
      case "close-press":
        await press(find(overlayFixtureClose[c.kind] ?? "close"))
        break
      case "hover":
      case "unhover":
        // Leave from far away: with every rect empty in jsdom, ui-sdk's bridge between trigger and content would
        // otherwise hold the pointer at (0, 0) inside it.
        await act(async () => {
          const at = step === "hover" ? 0 : 10_000
          const init = { pointerType: "mouse", clientX: at, clientY: at }
          find("trigger").dispatchEvent(
            new PointerEvent(
              step === "hover" ? "pointerenter" : "pointerleave",
              init
            )
          )
          if (step === "unhover")
            document.dispatchEvent(
              new PointerEvent("pointermove", { ...init, bubbles: true })
            )
        })
        break
      case "focus-trigger":
        // ui-sdk opens on focus only when the keyboard moved it there.
        await act(async () => {
          document.dispatchEvent(
            new KeyboardEvent("keydown", { key: "Tab", bubbles: true })
          )
          find("trigger").focus()
        })
        break
    }
  }
  const active = document.activeElement
  const role = active?.getAttribute("role")
  return {
    open,
    focused:
      role === "dialog" || role === "alertdialog"
        ? "content"
        : (active?.getAttribute("aria-label") ?? ""),
  }
}

/** Renders `ui` inside `direction` for one test; the next test's cleanup unmounts it. */
export async function mountOnWeb(
  ui: ReactNode,
  direction: "ltr" | "rtl" = "ltr"
): Promise<HTMLElement> {
  const host = document.body.appendChild(document.createElement("div"))
  const root = createRoot(host)
  cleanup = () => {
    act(() => root.unmount())
    host.remove()
    cleanup = undefined
  }
  await act(async () => root.render(<div dir={direction}>{ui}</div>))
  return host
}

/**
 * Presses `key` on whatever holds focus: keydown, then keyup. jsdom doesn't activate buttons from the keyboard, so this
 * does what a browser does for a `<button>`: Enter clicks on keydown and Space clicks on keyup, unless a handler
 * prevented the default.
 */
/** Presses a key on the focused element, or on `target` so a test can prove an unfocusable control ignores keys. */
export async function pressKeyOnWeb(
  key: string,
  { shift = false, target }: { shift?: boolean; target?: HTMLElement } = {}
) {
  await act(async () => {
    const element = target ?? (document.activeElement as HTMLElement)
    const press = (type: string) =>
      element.dispatchEvent(
        new KeyboardEvent(type, {
          key,
          shiftKey: shift,
          bubbles: true,
          cancelable: true,
        })
      )
    const down = press("keydown")
    const button = element instanceof HTMLButtonElement && !element.disabled
    if (button && down && key === "Enter") element.click()
    const up = press("keyup")
    if (button && down && up && key === " ") element.click()
  })
}

const setInputValue = Object.getOwnPropertyDescriptor(
  HTMLInputElement.prototype,
  "value"
)!.set!

/**
 * Edits the focused text field as a browser would, which jsdom doesn't: a key goes down, then a printable character or
 * Backspace/Delete that no handler prevented fires a cancelable `beforeinput`, replaces the selection (or the character
 * before or after a caret), moves the caret and fires `input`. A `{ paste }` step fires a `paste` event carrying the
 * text, and the field handles it.
 */
export async function editTextOnWeb(step: string | { paste: string }) {
  await act(async () => {
    const field = document.activeElement as HTMLInputElement
    if (typeof step !== "string") {
      const paste = new Event("paste", { bubbles: true, cancelable: true })
      Object.defineProperty(paste, "clipboardData", {
        value: { getData: () => step.paste },
      })
      field.dispatchEvent(paste)
      return
    }
    const down = field.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: step,
        bubbles: true,
        cancelable: true,
      })
    )
    const deleting = step === "Backspace" || step === "Delete"
    if (!down || (Array.from(step).length !== 1 && !deleting)) return
    const inputType =
      step === "Backspace"
        ? "deleteContentBackward"
        : step === "Delete"
          ? "deleteContentForward"
          : "insertText"
    const data = deleting ? null : step
    const allowed = field.dispatchEvent(
      new InputEvent("beforeinput", {
        inputType,
        data,
        bubbles: true,
        cancelable: true,
      })
    )
    if (!allowed) return
    const value = field.value
    let start = field.selectionStart ?? value.length
    let end = field.selectionEnd ?? value.length
    if (start === end && step === "Backspace") start = Math.max(0, start - 1)
    if (start === end && step === "Delete")
      end = Math.min(value.length, end + 1)
    const text = deleting ? "" : step
    const next = value.slice(0, start) + text + value.slice(end)
    if (next === value) return
    if (field.maxLength >= 0 && next.length > field.maxLength) return
    setInputValue.call(field, next)
    field.setSelectionRange(start + text.length, start + text.length)
    field.dispatchEvent(
      new InputEvent("input", { inputType, data, bubbles: true })
    )
  })
}
