import assert from "node:assert/strict"
import { test } from "vitest"

import { placeAnchored, placeBeside } from "./placement"

const bounds = { x: 0, y: 0, width: 1000, height: 800 }
const panel = { width: 200, height: 300 }

test("an anchored panel sits on its side, aligned to the trigger's edge", () => {
  const anchor = { x: 100, y: 100, width: 40, height: 40 }
  const place = (align: "start" | "center" | "end") =>
    placeAnchored({
      anchor,
      panel,
      bounds,
      side: "bottom",
      align,
      gap: 8,
      margin: 16,
    })
  assert.deepEqual(place("start"), {
    left: 100,
    top: 148,
    side: "bottom",
    maxHeight: 636,
    origin: { x: 0, y: -8 },
  })
  assert.deepEqual(place("center"), {
    left: 20,
    top: 148,
    side: "bottom",
    maxHeight: 636,
    origin: { x: 100, y: -8 },
  })
  // The end edge would leave the window, so the panel lines up with the trigger's start instead.
  assert.deepEqual(place("end"), {
    left: 100,
    top: 148,
    side: "bottom",
    maxHeight: 636,
    origin: { x: 0, y: -8 },
  })
  // Neither edge fits: it shifts in to the margin.
  const wide = placeAnchored({
    anchor,
    panel: { width: 990, height: 300 },
    bounds,
    side: "bottom",
    align: "end",
    gap: 8,
    margin: 16,
  })
  assert.equal(wide.left, 16)
  assert.equal(wide.origin.x, 104, "off its edge it grows from the centre")
})

test("an anchored panel flips to the side with room and stays inside the window", () => {
  const low = { x: 700, y: 600, width: 40, height: 40 }
  assert.deepEqual(
    placeAnchored({
      anchor: low,
      panel,
      bounds,
      side: "bottom",
      align: "start",
      gap: 8,
      margin: 16,
    }),
    {
      left: 700,
      top: 292,
      side: "top",
      maxHeight: 576,
      origin: { x: 0, y: 308 },
    }
  )
  const high = { x: 900, y: 40, width: 40, height: 40 }
  assert.deepEqual(
    placeAnchored({
      anchor: high,
      panel,
      bounds,
      side: "top",
      align: "start",
      gap: 8,
      margin: 16,
    }),
    {
      // Start-aligned it would leave the window; it lines up with the trigger's end.
      left: 740,
      top: 88,
      side: "bottom",
      maxHeight: 696,
      origin: { x: 200, y: -8 },
    }
  )
  // Room on neither side: the side with more, clamped to the window.
  const tall = { width: 200, height: 700 }
  const middle = { x: 100, y: 300, width: 40, height: 40 }
  const placed = placeAnchored({
    anchor: middle,
    panel: tall,
    bounds,
    side: "bottom",
    align: "start",
    gap: 8,
    margin: 16,
  })
  assert.equal(placed.side, "bottom")
  assert.equal(placed.top, 84)
})

test("a list that scrolls is cut to the room on its side instead of covering its trigger", () => {
  const tall = { width: 200, height: 700 }
  const middle = { x: 100, y: 300, width: 40, height: 40 }
  const placed = placeAnchored({
    anchor: middle,
    panel: tall,
    bounds,
    side: "bottom",
    align: "start",
    gap: 8,
    margin: 16,
    cut: true,
  })
  assert.deepEqual(placed, {
    left: 100,
    top: 348,
    side: "bottom",
    maxHeight: 436,
    origin: { x: 0, y: -8 },
  })
})

test("a submenu sits after its row, or before it when only that side has room, its top a border above the row's", () => {
  const panel = { width: 200, height: 120 }
  const bounds = { x: 0, y: 0, width: 1000, height: 600 }
  const row = { x: 500, y: 100, width: 200, height: 44 }
  assert.deepEqual(
    placeBeside({ anchor: row, panel, bounds, gap: 4, offset: 1, margin: 16 }),
    {
      left: 704,
      top: 99,
      side: "end",
      origin: { x: -4, y: 0 },
    }
  )
  const right = { ...row, x: 680 }
  assert.deepEqual(
    placeBeside({
      anchor: right,
      panel,
      bounds,
      gap: 4,
      offset: 1,
      margin: 16,
    }),
    {
      left: 476,
      top: 99,
      side: "start",
      origin: { x: 204, y: 0 },
    }
  )
  const low = { ...row, y: 560 }
  assert.equal(
    placeBeside({ anchor: low, panel, bounds, gap: 4, offset: 1, margin: 16 })
      .top,
    464,
    "kept in bounds"
  )
})

test("a panel stays inside the page's column, not over the sidebar beside it", () => {
  const placed = placeAnchored({
    anchor: { x: 300, y: 100, width: 48, height: 48 },
    panel: { width: 320, height: 200 },
    bounds: { x: 236, y: 0, width: 764, height: 800 },
    side: "bottom",
    align: "end",
    gap: 4,
    margin: 16,
  })
  assert.equal(placed.left, 300, "its other edge lines up instead")
  assert.equal(placed.origin.x, 0)
})
