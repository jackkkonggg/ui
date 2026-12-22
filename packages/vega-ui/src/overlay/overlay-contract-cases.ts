import type { OverlayKind, OverlayOptions } from "./overlay-model"

export { overlayFixtureClose, overlayFixtureStops } from "./overlay-fixture"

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

/** Cases measured on the web registry overlays. Every host plays them against the fixture in `overlay-fixture.ts`. */
export const overlayCases: readonly OverlayCase[] = [
  // Dialog
  {
    name: "Dialog: opening focuses the first focusable element",
    kind: "dialog",
    steps: ["trigger-press"],
    open: true,
    focused: "first",
  },
  {
    name: "Dialog: Tab moves to the next element",
    kind: "dialog",
    steps: ["trigger-press", "Tab"],
    open: true,
    focused: "second",
  },
  {
    name: "Dialog: Tab past the last element wraps to the first",
    kind: "dialog",
    steps: ["trigger-press", "Tab", "Tab", "Tab"],
    open: true,
    focused: "first",
  },
  {
    name: "Dialog: Shift+Tab from the first element wraps to the last",
    kind: "dialog",
    steps: ["trigger-press", "Shift+Tab"],
    open: true,
    focused: "close",
  },
  {
    name: "Dialog: Escape closes and returns focus to the trigger",
    kind: "dialog",
    steps: ["trigger-press", "Escape"],
    open: false,
    focused: "trigger",
  },
  {
    name: "Dialog: a Close part closes and returns focus to the trigger",
    kind: "dialog",
    steps: ["trigger-press", "close-press"],
    open: false,
    focused: "trigger",
  },
  {
    name: "Dialog: a press on the backdrop closes and returns focus to the trigger",
    kind: "dialog",
    steps: ["trigger-press", "backdrop-press"],
    open: false,
    focused: "trigger",
  },
  {
    name: "Dialog: dismissible={false} keeps it open on Escape",
    kind: "dialog",
    options: { dismissible: false },
    steps: ["trigger-press", "Escape"],
    open: true,
    focused: "first",
  },
  {
    name: "Dialog: dismissible={false} keeps it open on a backdrop press",
    kind: "dialog",
    options: { dismissible: false },
    steps: ["trigger-press", "backdrop-press"],
    open: true,
    focused: "first",
  },
  {
    name: "Dialog: dismissible={false} still closes from a Close part",
    kind: "dialog",
    options: { dismissible: false },
    steps: ["trigger-press", "close-press"],
    open: false,
    focused: "trigger",
  },
  {
    name: "Dialog: a non-modal dialog stays open on a press outside",
    kind: "dialog",
    options: { modal: false },
    steps: ["trigger-press", "outside-press"],
    open: true,
    focused: "outside",
  },
  // Sheet and Drawer
  {
    name: "Sheet: opening focuses the first focusable element",
    kind: "sheet",
    steps: ["trigger-press"],
    open: true,
    focused: "first",
  },
  {
    name: "Sheet: Tab past the last element wraps to the first",
    kind: "sheet",
    steps: ["trigger-press", "Tab", "Tab", "Tab"],
    open: true,
    focused: "first",
  },
  {
    name: "Sheet: Escape closes and returns focus to the trigger",
    kind: "sheet",
    steps: ["trigger-press", "Escape"],
    open: false,
    focused: "trigger",
  },
  {
    name: "Sheet: a press on the backdrop closes",
    kind: "sheet",
    steps: ["trigger-press", "backdrop-press"],
    open: false,
    focused: "trigger",
  },
  {
    name: "Drawer: opening focuses the first focusable element",
    kind: "drawer",
    steps: ["trigger-press"],
    open: true,
    focused: "first",
  },
  {
    name: "Drawer: Shift+Tab from the first element wraps to the last",
    kind: "drawer",
    steps: ["trigger-press", "Shift+Tab"],
    open: true,
    focused: "close",
  },
  {
    name: "Drawer: Escape closes and returns focus to the trigger",
    kind: "drawer",
    steps: ["trigger-press", "Escape"],
    open: false,
    focused: "trigger",
  },
  {
    name: "Drawer: a press on the backdrop closes",
    kind: "drawer",
    steps: ["trigger-press", "backdrop-press"],
    open: false,
    focused: "trigger",
  },
  // AlertDialog
  {
    name: "AlertDialog: opening focuses the first Close part, Cancel",
    kind: "alert-dialog",
    steps: ["trigger-press"],
    open: true,
    focused: "cancel",
  },
  {
    name: "AlertDialog: Tab moves between the answers and wraps",
    kind: "alert-dialog",
    steps: ["trigger-press", "Tab", "Tab"],
    open: true,
    focused: "cancel",
  },
  {
    name: "AlertDialog: a press on the backdrop does nothing",
    kind: "alert-dialog",
    steps: ["trigger-press", "backdrop-press"],
    open: true,
    focused: "cancel",
  },
  {
    name: "AlertDialog: Escape closes and returns focus to the trigger",
    kind: "alert-dialog",
    steps: ["trigger-press", "Escape"],
    open: false,
    focused: "trigger",
  },
  {
    name: "AlertDialog: an answer closes and returns focus to the trigger",
    kind: "alert-dialog",
    steps: ["trigger-press", "close-press"],
    open: false,
    focused: "trigger",
  },
  // Popover
  {
    name: "Popover: opening focuses the first focusable element",
    kind: "popover",
    steps: ["trigger-press"],
    open: true,
    focused: "first",
  },
  {
    name: "Popover: Tab moves to the next element",
    kind: "popover",
    steps: ["trigger-press", "Tab"],
    open: true,
    focused: "second",
  },
  {
    name: "Popover: Tab past the last element leaves for the page and closes",
    kind: "popover",
    steps: ["trigger-press", "Tab", "Tab"],
    open: false,
    focused: "outside",
  },
  {
    name: "Popover: Shift+Tab from the first element returns to the trigger and stays open",
    kind: "popover",
    steps: ["trigger-press", "Shift+Tab"],
    open: true,
    focused: "trigger",
  },
  {
    name: "Popover: pressing the trigger again closes it",
    kind: "popover",
    steps: ["trigger-press", "Shift+Tab", "trigger-press"],
    open: false,
    focused: "trigger",
  },
  {
    name: "Popover: Escape closes and returns focus to the trigger",
    kind: "popover",
    steps: ["trigger-press", "Escape"],
    open: false,
    focused: "trigger",
  },
  {
    name: "Popover: a press outside closes and leaves focus where it landed",
    kind: "popover",
    steps: ["trigger-press", "outside-press"],
    open: false,
    focused: "outside",
  },
  // Tooltip
  {
    name: "Tooltip: the pointer opens it at once",
    kind: "tooltip",
    steps: ["hover"],
    open: true,
    focused: "",
  },
  {
    name: "Tooltip: the pointer leaving closes it at once",
    kind: "tooltip",
    steps: ["hover", "unhover", { wait: 1 }],
    open: false,
    focused: "",
  },
  {
    name: "Tooltip: keyboard focus opens it at once",
    kind: "tooltip",
    steps: ["focus-trigger"],
    open: true,
    focused: "trigger",
  },
  {
    name: "Tooltip: Escape closes it and focus stays on the trigger",
    kind: "tooltip",
    steps: ["focus-trigger", "Escape"],
    open: false,
    focused: "trigger",
  },
  {
    name: "Tooltip: a longer delay holds it closed when no tooltip was open in the last 400 ms",
    kind: "tooltip",
    options: { delay: 600 },
    steps: [{ wait: 1000 }, "hover", { wait: 599 }],
    open: false,
    focused: "",
  },
  // HoverCard
  {
    name: "HoverCard: the pointer waits 600 ms",
    kind: "hover-card",
    steps: ["hover", { wait: 599 }],
    open: false,
    focused: "",
  },
  {
    name: "HoverCard: the pointer opens it after 600 ms",
    kind: "hover-card",
    steps: ["hover", { wait: 600 }],
    open: true,
    focused: "",
  },
  {
    name: "HoverCard: keyboard focus waits the same 600 ms",
    kind: "hover-card",
    steps: ["focus-trigger", { wait: 599 }],
    open: false,
    focused: "trigger",
  },
  {
    name: "HoverCard: keyboard focus opens it after 600 ms and keeps focus on the trigger",
    kind: "hover-card",
    steps: ["focus-trigger", { wait: 600 }],
    open: true,
    focused: "trigger",
  },
  {
    name: "HoverCard: Tab from the trigger moves into the card",
    kind: "hover-card",
    steps: ["focus-trigger", { wait: 600 }, "Tab"],
    open: true,
    focused: "inner",
  },
  {
    name: "HoverCard: Tab past the card's end leaves for the page and closes",
    kind: "hover-card",
    steps: ["focus-trigger", { wait: 600 }, "Tab", "Tab"],
    open: false,
    focused: "outside",
  },
  {
    name: "HoverCard: Escape closes it and focus stays on the trigger",
    kind: "hover-card",
    steps: ["focus-trigger", { wait: 600 }, "Escape"],
    open: false,
    focused: "trigger",
  },
  {
    name: "HoverCard: it stays 299 ms after the pointer leaves",
    kind: "hover-card",
    steps: ["hover", { wait: 600 }, "unhover", { wait: 299 }],
    open: true,
    focused: "",
  },
  {
    name: "HoverCard: it closes 300 ms after the pointer leaves",
    kind: "hover-card",
    steps: ["hover", { wait: 600 }, "unhover", { wait: 300 }],
    open: false,
    focused: "",
  },
]
