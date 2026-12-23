import assert from "node:assert/strict"
import { test } from "vitest"

import { createTypeahead, TYPEAHEAD_RESET_MS } from "../list-keys"
import { selectedLabel, selectKey, selectOpened } from "./select-model"

/** A clock the type-ahead reads, moved by hand. */
function clock() {
  let time = 0
  return { now: () => time, advance: (ms: number) => (time += ms) }
}

test("type-ahead extends within the reset time, cycles on a repeated letter and starts over after it", () => {
  const time = clock()
  const typeahead = createTypeahead(time.now)
  const options = [
    { value: "a", label: "Season 1" },
    { value: "b", label: "Specials" },
    { value: "c", label: "Season 2" },
    { value: "d", label: "Size" },
  ]
  const type = (from: number | null, key: string) =>
    selectKey(options, from, { key }, typeahead).highlighted
  assert.equal(type(null, "s"), 0)
  time.advance(100)
  assert.equal(type(0, "s"), 1, "a repeated letter moves to the next match")
  time.advance(TYPEAHEAD_RESET_MS + 1)
  assert.equal(type(1, "s"), 2)
  time.advance(100)
  assert.equal(type(2, "i"), 3, "'si' matches Size")
  time.advance(100)
  assert.equal(type(3, "x"), 3, "no match keeps the highlight")
  assert.equal(
    selectKey(options, 3, { key: "s", metaKey: true }, typeahead).highlighted,
    3,
    "a command key types nothing"
  )
})

test("a select opens on its chosen option; arrows stop at the ends; Return chooses; disabled is skipped", () => {
  const options = [
    { value: "1", label: "Season 1" },
    { value: "2", label: "Season 2", disabled: true },
    { value: "3", label: "Season 3" },
  ]
  const typeahead = createTypeahead(clock().now)
  assert.equal(selectOpened(options, "3"), 2)
  assert.equal(selectOpened(options, "2"), null)
  assert.deepEqual(selectKey(options, 0, { key: "ArrowDown" }, typeahead), {
    highlighted: 2,
  })
  assert.deepEqual(selectKey(options, 2, { key: "ArrowDown" }, typeahead), {
    highlighted: 2,
  })
  assert.deepEqual(selectKey(options, null, { key: "ArrowUp" }, typeahead), {
    highlighted: 2,
  })
  assert.deepEqual(selectKey(options, 2, { key: "Home" }, typeahead), {
    highlighted: 0,
  })
  assert.deepEqual(selectKey(options, 2, { key: "Enter" }, typeahead), {
    highlighted: 2,
    choose: "3",
  })
  assert.deepEqual(selectKey(options, 2, { key: "Escape" }, typeahead), {
    highlighted: 2,
    close: "Escape",
  })
  assert.equal(selectedLabel(options, "3", "Season"), "Season 3")
  assert.equal(selectedLabel(options, "9", "Season"), "Season")
})
