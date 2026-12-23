import assert from "node:assert/strict"
import { test } from "vitest"

import { createTypeahead, TYPEAHEAD_RESET_MS } from "../list-keys"
import {
  menuKey,
  menuPointAt,
  menuPointAway,
  type MenuPath,
} from "./menu-model"
import type { MenuEntry } from "./menu.types"

/** A clock the type-ahead reads, moved by hand. */
function clock() {
  let time = 0
  return { now: () => time, advance: (ms: number) => (time += ms) }
}

const noop = () => undefined
/** Season-menu-shaped entries: a submenu first, a heading, a separator and a content row the keyboard passes over. */
const menuItems: readonly MenuEntry[] = [
  {
    kind: "submenu",
    key: "size",
    label: "Size",
    items: [
      { kind: "item", key: "compact", label: "Compact", onSelect: noop },
      { kind: "separator", key: "rule" },
      { kind: "item", key: "standard", label: "Standard", onSelect: noop },
    ],
  },
  { kind: "content", key: "usage", content: null },
  { kind: "separator", key: "rule" },
  {
    kind: "item",
    key: "keep",
    label: "Keep up with new episodes",
    onSelect: noop,
  },
  {
    kind: "item",
    key: "source",
    label: "Choose a specific source…",
    disabled: true,
    onSelect: noop,
  },
  { kind: "heading", key: "heading", label: "Stop" },
  { kind: "item", key: "stop", label: "Stop keeping up", href: "/library" },
]

test("a menu's arrows wrap past both ends over items and submenu rows only, Home and End go to the ends", () => {
  const typeahead = createTypeahead(clock().now)
  const press = (path: MenuPath, key: string) =>
    menuKey(menuItems, path, { key }, typeahead).path
  assert.deepEqual(
    press([null], "ArrowDown"),
    [0],
    "down from nothing lands on the first row"
  )
  assert.deepEqual(
    press([null], "ArrowUp"),
    [6],
    "up from nothing lands on the last row"
  )
  assert.deepEqual(
    press([0], "ArrowDown"),
    [3],
    "content, separators and headings are passed over"
  )
  assert.deepEqual(
    press([3], "ArrowDown"),
    [6],
    "a disabled row is passed over"
  )
  assert.deepEqual(
    press([6], "ArrowDown"),
    [0],
    "down from the last row wraps to the first"
  )
  assert.deepEqual(
    press([0], "ArrowUp"),
    [6],
    "up from the first row wraps to the last"
  )
  assert.deepEqual(press([3], "Home"), [0])
  assert.deepEqual(press([3], "End"), [6])
})

test("a menu types ahead over its labels and chooses with Return or Space, never a disabled row", () => {
  const time = clock()
  const typeahead = createTypeahead(time.now)
  assert.deepEqual(
    menuKey(menuItems, [null], { key: "s" }, typeahead).path,
    [0],
    "'s' finds Size"
  )
  time.advance(100)
  assert.deepEqual(
    menuKey(menuItems, [0], { key: "s" }, typeahead).path,
    [6],
    "a repeated 's' skips the disabled row"
  )
  time.advance(TYPEAHEAD_RESET_MS + 1)
  assert.deepEqual(menuKey(menuItems, [0], { key: "k" }, typeahead).path, [3])
  assert.deepEqual(
    menuKey(menuItems, [0], { key: "k", metaKey: true }, typeahead).path,
    [0],
    "⌘K types nothing"
  )
  assert.equal(
    menuKey(menuItems, [3], { key: "Enter" }, typeahead).choose?.key,
    "keep"
  )
  assert.equal(
    menuKey(menuItems, [6], { key: " " }, typeahead).choose?.key,
    "stop"
  )
  assert.equal(
    menuKey(menuItems, [4], { key: "Enter" }, typeahead).choose,
    undefined
  )
  assert.equal(
    menuKey(menuItems, [null], { key: "Tab" }, typeahead).close,
    "Tab"
  )
})

test("→ opens a submenu with its first row lit, ← and Escape close it, and Escape at the top closes the menu", () => {
  const typeahead = createTypeahead(clock().now)
  const press = (path: MenuPath, key: string) =>
    menuKey(menuItems, path, { key }, typeahead)
  assert.deepEqual(press([0], "ArrowRight").path, [0, 0])
  assert.deepEqual(
    press([0], "Enter").path,
    [0, 0],
    "Return on a submenu row opens it"
  )
  assert.deepEqual(
    press([3], "ArrowRight").path,
    [3],
    "→ on an item does nothing"
  )
  assert.deepEqual(
    press([0, 0], "ArrowDown").path,
    [0, 2],
    "the keys act on the open submenu"
  )
  assert.deepEqual(
    press([0, 2], "ArrowDown").path,
    [0, 0],
    "and wrap inside it"
  )
  assert.equal(press([0, 2], "Enter").choose?.key, "standard")
  assert.deepEqual(
    press([0, 2], "ArrowLeft").path,
    [0],
    "← closes the submenu and keeps its row lit"
  )
  assert.deepEqual(
    press([0, 2], "Escape"),
    { path: [0] },
    "Escape closes only the submenu"
  )
  assert.equal(press([0], "Escape").close, "Escape")
  assert.deepEqual(
    press([0], "ArrowLeft").path,
    [0],
    "← at the top does nothing"
  )
})

test("the pointer lights a row, opens a submenu row's submenu with nothing lit and keeps it while it is open", () => {
  assert.deepEqual(
    menuPointAt(menuItems, [null], 0, 0),
    [0, null],
    "a submenu row opens its submenu"
  )
  assert.deepEqual(
    menuPointAt(menuItems, [0, 2], 0, 0),
    [0, 2],
    "staying on its row keeps the submenu"
  )
  assert.deepEqual(
    menuPointAt(menuItems, [0, null], 1, 2),
    [0, 2],
    "a row in the submenu takes the highlight"
  )
  assert.deepEqual(
    menuPointAt(menuItems, [0, 2], 0, 3),
    [3],
    "another row closes the submenu"
  )
  assert.deepEqual(
    menuPointAt(menuItems, [3], 0, 4),
    [3],
    "a disabled row takes nothing"
  )
  assert.deepEqual(menuPointAway([3], 0, 3), [null])
  assert.deepEqual(
    menuPointAway([0, null], 0, 0),
    [0, null],
    "leaving a row whose submenu is open keeps it lit"
  )
})
