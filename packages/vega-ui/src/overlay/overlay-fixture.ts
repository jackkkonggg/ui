import type { FocusStop, OverlayKind } from "./overlay-model"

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
