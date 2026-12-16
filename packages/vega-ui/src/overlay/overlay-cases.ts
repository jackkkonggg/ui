import {
  closeDelay,
  focusAfterClose,
  initialFocusTarget,
  isWarm,
  openDelay,
  overlayBehaviour,
  overlayCloses,
  overlayTab,
  type FocusStop,
  type OverlayKind,
  type OverlayOptions,
  type OverlayReason,
} from "./overlay-model"

/**
 * One step a case plays. The page around every fixture is a `before` button, the `trigger`, the overlay's content and
 * an `outside` button, in that order.
 */
export type OverlayStep =
  /** Press the trigger with a pointer, which also focuses it. */
  | "trigger-press"
  | "Escape"
  | "Tab"
  | "Shift+Tab"
  /** Press the focusable `outside` button. */
  | "outside-press"
  /** Press the dim behind a modal overlay. */
  | "backdrop-press"
  /** Press the fixture's Close part. */
  | "close-press"
  /** The pointer comes to rest on the trigger, or leaves it. */
  | "hover"
  | "unhover"
  /** Keyboard focus reaches the trigger. */
  | "focus-trigger"
  | { wait: number }

export type OverlayCase = {
  name: string
  kind: OverlayKind
  options?: OverlayOptions
  steps: readonly OverlayStep[]
  open: boolean
  /** The focused element's label, `""` when nothing in the fixture holds focus. */
  focused: string
  /** Why the web host can't run this case, when it can't. The model still does. */
  webSkip?: string
}

export type OverlayOutcome = { open: boolean; focused: string }

/** The focusable elements in each kind's fixture content, in tab order. */
export const overlayFixtureStops: Record<OverlayKind, readonly FocusStop[]> = {
  dialog: [{ id: "first" }, { id: "second" }, { id: "close", close: true }],
  sheet: [{ id: "first" }, { id: "second" }, { id: "close", close: true }],
  drawer: [{ id: "first" }, { id: "second" }, { id: "close", close: true }],
  "alert-dialog": [
    { id: "cancel", close: true },
    { id: "action", close: true },
  ],
  popover: [{ id: "first" }, { id: "second" }],
  tooltip: [],
  "hover-card": [{ id: "inner" }],
}

/** The Close part `close-press` presses in each fixture. */
export const overlayFixtureClose: Partial<Record<OverlayKind, string>> = {
  dialog: "close",
  sheet: "close",
  drawer: "close",
  "alert-dialog": "action",
}

/** Plays a case through the shared model, with a simulated clock. */
export function replayOverlayCase(c: OverlayCase): OverlayOutcome {
  const stops = overlayFixtureStops[c.kind]
  const options = c.options ?? {}
  const behaviour = overlayBehaviour(c.kind, options)
  let now = 0
  let open = false
  let focused = ""
  let lastClosedAt: number | undefined
  let pending: { at: number; open: boolean } | undefined
  const inside = () =>
    focused === "content" || stops.some((s) => s.id === focused)
  const show = () => {
    open = true
    pending = undefined
    const target = initialFocusTarget(c.kind, stops, options)
    if (target !== undefined) focused = target
  }
  const close = (reason: OverlayReason, pressedFocusable = false) => {
    if (!open || !overlayCloses(c.kind, reason, options)) return false
    open = false
    pending = undefined
    lastClosedAt = now
    if (focusAfterClose(reason, pressedFocusable) === "trigger")
      focused = "trigger"
    return true
  }
  const schedule = (next: boolean, delay: number | undefined) => {
    if (delay === undefined) return
    if (delay === 0) {
      open = next
      pending = undefined
      if (!next) lastClosedAt = now
      return
    }
    pending = { at: now + delay, open: next }
  }
  for (const step of c.steps) {
    if (typeof step !== "string") {
      now += step.wait
      if (pending && pending.at <= now) {
        if (pending.open) open = true
        else {
          open = false
          lastClosedAt = pending.at
        }
        pending = undefined
      }
      continue
    }
    switch (step) {
      case "trigger-press":
        focused = "trigger"
        if (!open) show()
        else close("trigger-press")
        break
      case "Escape":
        close("escape-key")
        break
      case "close-press":
        close("close-press")
        break
      case "backdrop-press":
        if (open && behaviour.modal !== false) close("outside-press")
        break
      case "outside-press":
        focused = "outside"
        close("outside-press", true)
        break
      case "Tab":
      case "Shift+Tab": {
        const shift = step === "Shift+Tab"
        if (
          open &&
          focused === "trigger" &&
          !shift &&
          behaviour.tab !== "trap"
        ) {
          if (stops.length) {
            focused = stops[0].id
            break
          }
        }
        if (!open || !inside()) {
          focused = shift ? "before" : "outside"
          if (open) close("focus-out")
          break
        }
        const outcome = overlayTab(c.kind, stops, focused, shift, options)
        if ("leave" in outcome) {
          focused = shift ? "trigger" : "outside"
          close("focus-out")
        } else focused = outcome.focus
        break
      }
      case "hover":
        if (!open)
          schedule(
            true,
            openDelay(
              c.kind,
              "pointer",
              isWarm(c.kind, now, { anyOpen: false, lastClosedAt }),
              options
            )
          )
        else pending = undefined
        break
      case "unhover":
        if (pending?.open) pending = undefined
        else if (open) schedule(false, closeDelay(c.kind, options))
        break
      case "focus-trigger":
        focused = "trigger"
        if (!open) schedule(true, openDelay(c.kind, "focus", false, options))
        break
    }
  }
  return { open, focused }
}
