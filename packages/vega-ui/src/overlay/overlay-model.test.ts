import { describe, expect, it } from "vitest"

import { replayOverlayCase } from "./overlay-cases"
import { overlayCases } from "./overlay-contract-cases"
import {
  closingWith,
  escapeTarget,
  focusAfterClose,
  initialFocusTarget,
  isWarm,
  openDelay,
  outsidePressTarget,
  overlayCloses,
  overlayTab,
  type OverlayLayer,
} from "./overlay-model"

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

describe("stacks", () => {
  const stack: OverlayLayer[] = [
    { id: "account", kind: "dialog" },
    { id: "password", kind: "dialog", parent: "account" },
    { id: "hint", kind: "tooltip", parent: "password" },
  ]

  it("sends Escape and outside presses to the topmost layer only", () => {
    expect(escapeTarget(stack)).toBe("hint")
    expect(escapeTarget(stack.slice(0, 2))).toBe("password")
    expect(outsidePressTarget(stack.slice(0, 2))).toBe("password")
  })

  it("lets Escape reach no further than a layer that refuses it", () => {
    expect(
      escapeTarget([
        { id: "a", kind: "dialog" },
        { id: "b", kind: "dialog", options: { dismissible: false } },
      ])
    ).toBeUndefined()
  })

  it("closes the layers opened from a closing layer", () => {
    expect(closingWith(stack, "account")).toEqual([
      "account",
      "password",
      "hint",
    ])
    expect(closingWith(stack, "password")).toEqual(["password", "hint"])
  })
})
