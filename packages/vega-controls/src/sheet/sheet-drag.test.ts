import assert from "node:assert/strict"
import { test } from "vitest"

import {
  createSheetDrag,
  sheetGeometry,
  sheetGesture,
  sheetDragStarts,
  sheetOffset,
  sheetRelease,
} from "./sheet-drag"

test("a held drag stays open at the threshold until distance or velocity exceeds it", () => {
  assert.equal(sheetRelease(100, 0.5, 400), "settle")
  assert.equal(sheetRelease(100, 0.51, 400), "close")
})

test("a drag down follows the finger, one up resists, and a short or sideways touch stays a press", () => {
  assert.equal(sheetOffset(120), 120)
  assert.equal(sheetOffset(-50), -5)
  assert.equal(
    sheetDragStarts(0, 4),
    false,
    "a touch that barely moves is a press"
  )
  assert.equal(
    sheetDragStarts(40, 20),
    false,
    "a sideways move leaves the sheet where it is"
  )
  assert.equal(sheetDragStarts(2, 12), true)
})

test("released past a quarter of the sheet, or flicked down, it closes; short of that it settles back", () => {
  assert.equal(sheetRelease(101, 0, 400), "close")
  assert.equal(sheetRelease(99, 0, 400), "settle")
  assert.equal(
    sheetRelease(30, 0.8, 400),
    "close",
    "a flick closes from anywhere"
  )
  assert.equal(
    sheetRelease(-80, 1.2, 400),
    "settle",
    "a drag up never closes it"
  )
})

test("the inner list hands a downward drag to its sheet only at the top", () => {
  assert.equal(sheetGesture(1, 15, 80, 20, false), "scroll")
  assert.equal(sheetGesture(1, -15, 80, 0, false), "scroll")
  assert.equal(sheetGesture(1, 15, 80, 0, false), "sheet")
  assert.equal(sheetGesture(1, 15, 80, 20, true), "sheet")
  assert.equal(sheetGesture(24, 1, 10, 20, false), "back")
  assert.equal(sheetGesture(24, 1, 90, 0, false), "scroll")
})

test("sheet insets keep the header below the top edge without double counting the keyboard", () => {
  const phone = {
    top: 59,
    bottom: 34,
    keyboard: 0,
    left: 0,
    right: 0,
    tabBar: 84,
  }
  assert.equal(sheetGeometry(852, phone).padding, 34)
  assert.deepEqual(sheetGeometry(852, { ...phone, keyboard: 340 }), {
    padding: 0,
    cap: 453,
  })
  assert.equal(sheetGeometry(52, phone).cap, 0)
})

test("distance scrolled before the gesture transfers does not dismiss the sheet", () => {
  const drag = createSheetDrag()
  drag.start(80)
  drag.scroll(100)
  assert.equal(drag.capture(0, 30), false)
  drag.scroll(0)
  assert.equal(drag.capture(0, 110), true)
  assert.equal(drag.offset(0, 10), 10)
  assert.equal(drag.release(0, 10, 0, 0, 390, 400), "settle")
  drag.start(80)
  drag.startHeader()
  assert.equal(drag.capture(0, 16), true)
  assert.equal(drag.offset(0, 120), 120)
  assert.equal(drag.release(0, 120, 0, 0, 390, 400), "drag")
})

test("only a horizontal swipe from the screen edge takes the back gesture", () => {
  const drag = createSheetDrag()
  drag.start(180)
  assert.equal(drag.capture(20, 0), false)
  drag.start(8)
  assert.equal(drag.capture(20, 0), true)
  assert.equal(drag.offset(35, 2), 35)
  assert.equal(drag.release(110, 0, 0, 0, 390, 400), "back")
})
