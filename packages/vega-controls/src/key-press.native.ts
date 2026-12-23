import { keyboardInput } from "@jackkkonggg/vega-native/controls"

// These controls and vega-native's own each note whether a key or the pointer acted last. That package exports only a
// reader for its note, so a change in what it says since ours was taken means one of its controls acted later.
let ours = false
let theirs = false

/** Notes a press, by a key or by the pointer. The caller knows which: see `Button`. */
export function notePress(byKey: boolean) {
  ours = byKey
  theirs = keyboardInput()
}

/** Notes a key heard by an open panel, pressing nothing yet. */
export function noteKey() {
  notePress(true)
}

/** Notes the mouse moving onto a control. */
export function notePointer() {
  ours = false
  theirs = keyboardInput()
}

/** Whether a key, rather than the pointer, acted last: what it opens or closes then changes at once. */
export function lastPressWasKey() {
  const now = keyboardInput()
  return now === theirs ? ours : now
}
