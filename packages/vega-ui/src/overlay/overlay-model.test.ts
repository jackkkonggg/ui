import { describe, expect, it } from "vitest"

import {
  overlayCases,
  overlayFixtureStops,
  type OverlayCase,
  type OverlayOutcome,
} from "./overlay-contract-cases"
import {
  closeDelay,
  focusAfterClose,
  initialFocusTarget,
  isWarm,
  openDelay,
  overlayBehaviour,
  overlayCloses,
  overlayTab,
  type OverlayReason,
} from "./overlay-model"

/** Plays a case through the shared model, with a simulated clock. */
function replayOverlayCase(c: OverlayCase): OverlayOutcome {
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

describe("the overlay model meets the overlay contract", () => {
  it.each(overlayCases)("$name", (c) => {
    expect(replayOverlayCase(c)).toEqual({ open: c.open, focused: c.focused })
  })
})

describe("overlayCloses", () => {
  it("keeps an alert dialog open on a backdrop press but not on Escape", () => {
    expect(overlayCloses("alert-dialog", "outside-press")).toBe(false)
    expect(overlayCloses("alert-dialog", "escape-key")).toBe(true)
  })

  it("lets dismissible={false} refuse only dismissals", () => {
    const options = { dismissible: false }
    expect(overlayCloses("popover", "escape-key", options)).toBe(false)
    expect(overlayCloses("popover", "focus-out", options)).toBe(false)
    expect(overlayCloses("popover", "trigger-press", options)).toBe(true)
    expect(overlayCloses("dialog", "close-press", options)).toBe(true)
  })

  it("closes a popover when focus leaves, and never a modal or non-modal dialog", () => {
    expect(overlayCloses("popover", "focus-out")).toBe(true)
    expect(overlayCloses("dialog", "focus-out")).toBe(false)
    expect(overlayCloses("dialog", "focus-out", { modal: false })).toBe(false)
  })

  it("toggles only the popover from its trigger", () => {
    expect(overlayCloses("popover", "trigger-press")).toBe(true)
    expect(overlayCloses("dialog", "trigger-press")).toBe(false)
  })
})

describe("focus", () => {
  it("lands on the content when nothing inside can take focus", () => {
    expect(initialFocusTarget("dialog", [])).toBe("content")
  })

  it("falls back to the first element in an alert dialog without a Close part", () => {
    expect(initialFocusTarget("alert-dialog", [{ id: "a" }])).toBe("a")
  })

  it("takes the caller's initialFocus over the kind's own choice", () => {
    const stops = [{ id: "a" }, { id: "close", close: true }]
    expect(
      initialFocusTarget("dialog", stops, { initialFocus: "content" })
    ).toBe("content")
    expect(
      initialFocusTarget("alert-dialog", stops, { initialFocus: "none" })
    ).toBeUndefined()
    expect(
      initialFocusTarget("alert-dialog", stops, { initialFocus: "auto" })
    ).toBe("close")
  })

  it("leaves focus alone for the hover overlays", () => {
    expect(initialFocusTarget("hover-card", [{ id: "a" }])).toBeUndefined()
  })

  it("stays put after focus leaves or a press lands on something focusable", () => {
    expect(focusAfterClose("focus-out")).toBe("stay")
    expect(focusAfterClose("outside-press", true)).toBe("stay")
    expect(focusAfterClose("outside-press")).toBe("trigger")
    expect(focusAfterClose("escape-key")).toBe("trigger")
  })

  it("lets a non-modal dialog's Tab flow out like a popover's", () => {
    const stops = [{ id: "a" }]
    expect(overlayTab("dialog", stops, "a", false, { modal: false })).toEqual({
      leave: true,
    })
    expect(overlayTab("dialog", stops, "a", false)).toEqual({ focus: "a" })
  })
})

describe("hover timing", () => {
  it("skips a tooltip's delay while another is warm", () => {
    expect(openDelay("tooltip", "pointer", true, { delay: 600 })).toBe(0)
    expect(openDelay("tooltip", "pointer", false, { delay: 600 })).toBe(600)
  })

  it("keeps a tooltip warm for 400 ms after one closes", () => {
    expect(isWarm("tooltip", 399, { anyOpen: false, lastClosedAt: 0 })).toBe(
      true
    )
    expect(isWarm("tooltip", 400, { anyOpen: false, lastClosedAt: 0 })).toBe(
      false
    )
    expect(isWarm("tooltip", 0, { anyOpen: true })).toBe(true)
  })

  it("never warms hover cards, and makes focus wait their delay", () => {
    expect(isWarm("hover-card", 0, { anyOpen: true })).toBe(false)
    expect(openDelay("hover-card", "focus", false, { delay: 200 })).toBe(200)
    expect(openDelay("tooltip", "focus", false, { delay: 600 })).toBe(0)
  })

  it("has no timing for overlays that don't open on hover", () => {
    expect(openDelay("dialog", "pointer", false)).toBeUndefined()
  })
})
