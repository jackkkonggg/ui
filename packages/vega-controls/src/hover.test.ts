import assert from "node:assert/strict"
import { test } from "vitest"

import { hoverHandlers } from "./hover"

test("only the first non-touch move per row visit signals intent across renders", () => {
  let intents = 0
  const render = () =>
    hoverHandlers(
      () => {},
      () => intents++
    )
  const mouse = { pointerType: "mouse", currentTarget: {} }
  const row = render()
  row.onPointerEnter(mouse)
  row.onPointerMove?.({ ...mouse, pointerType: "touch" })
  assert.equal(intents, 0)
  row.onPointerMove?.(mouse)
  const updated = render()
  updated.onPointerMove?.(mouse)
  assert.equal(intents, 1)
  updated.onPointerLeave(mouse)
  updated.onPointerEnter(mouse)
  updated.onPointerMove?.(mouse)
  assert.equal(intents, 2)
})
