import {
  edgeHighlight,
  landable,
  typedCharacter,
  type NavKey,
  type NavRow,
  type Typeahead,
} from "../list-keys"
import type { MenuEntry, MenuItemEntry } from "./menu.types"

/**
 * The highlighted row of each open level: the menu first, then each submenu, opened from the row highlighted on the
 * level before it. `[null]` is an open menu with nothing highlighted.
 */
export type MenuPath = readonly (number | null)[]

/** The entries of the level at `depth`: the menu's own at 0, otherwise the submenu its parent's highlight opened. */
export function menuLevel(
  items: readonly MenuEntry[],
  path: MenuPath,
  depth: number
): readonly MenuEntry[] {
  let level = items
  for (let index = 0; index < depth; index += 1) {
    const entry = level[path[index] ?? -1]
    if (entry?.kind !== "submenu") return []
    level = entry.items
  }
  return level
}

/** Items and submenu rows take the highlight unless disabled; separators, headings and content rows never do. */
function navRows(entries: readonly MenuEntry[]): NavRow[] {
  return entries.map((entry) =>
    entry.kind === "item" || entry.kind === "submenu"
      ? { label: entry.label, disabled: entry.disabled === true }
      : { label: "", disabled: true }
  )
}

/** The next row `by` one down (1) or up (-1) from `from`, wrapping past either end; from none, the first or last. */
function stepWrapping(
  rows: readonly NavRow[],
  from: number | null,
  by: 1 | -1
): number | null {
  if (from === null) return edgeHighlight(rows, by === 1 ? "first" : "last")
  for (let offset = 1; offset <= rows.length; offset += 1) {
    const index =
      (((from + by * offset) % rows.length) + rows.length) % rows.length
    if (landable(rows[index])) return index
  }
  return from
}

/** The path with the submenu of the row at the end of it opened, its first row highlighted (`first`) or none. */
function openSubmenu(
  items: readonly MenuEntry[],
  path: MenuPath,
  first: boolean
): MenuPath {
  const depth = path.length - 1
  const entry = menuLevel(items, path, depth)[path[depth] ?? -1]
  if (entry?.kind !== "submenu" || entry.disabled === true) return path
  return [...path, first ? edgeHighlight(navRows(entry.items), "first") : null]
}

/** What a key did to an open menu: the new path, and the item chosen or the reason the whole menu closed. */
export type MenuOutcome = {
  path: MenuPath
  choose?: MenuItemEntry
  close?: "Escape" | "Tab"
}

/**
 * A key pressed while a menu has focus, acting on its deepest open level, as Base UI's menu: ↓ ↑ move the highlight
 * and wrap, Home and End go to the first and last row, a letter types ahead, Return or Space chooses an item or opens
 * a submenu, → opens the highlighted row's submenu with its first row highlighted, ← and Escape close the deepest
 * submenu (Escape closes the menu from its top level), and Tab closes the menu.
 */
export function menuKey(
  items: readonly MenuEntry[],
  path: MenuPath,
  key: NavKey,
  typeahead: Typeahead
): MenuOutcome {
  const depth = path.length - 1
  const entries = menuLevel(items, path, depth)
  const rows = navRows(entries)
  const at = path[depth] ?? null
  const moved = (index: number | null): MenuOutcome => ({
    path: [...path.slice(0, depth), index],
  })
  switch (key.key) {
    case "ArrowDown":
      return moved(stepWrapping(rows, at, 1))
    case "ArrowUp":
      return moved(stepWrapping(rows, at, -1))
    case "Home":
      return moved(edgeHighlight(rows, "first"))
    case "End":
      return moved(edgeHighlight(rows, "last"))
    case "ArrowRight":
      return { path: openSubmenu(items, path, true) }
    case "ArrowLeft":
      return { path: depth > 0 ? path.slice(0, -1) : path }
    case "Escape":
      return depth > 0 ? { path: path.slice(0, -1) } : { path, close: "Escape" }
    case "Tab":
      return { path, close: "Tab" }
    case "Enter":
    case " ": {
      const entry = at === null ? undefined : entries[at]
      if (entry?.kind === "submenu")
        return { path: openSubmenu(items, path, true) }
      return entry?.kind === "item" && entry.disabled !== true
        ? { path, choose: entry }
        : { path }
    }
  }
  const character = typedCharacter(key)
  return character === null ? { path } : moved(typeahead(rows, at, character))
}

/**
 * The pointer arriving on row `index` of the level at `depth`: it takes the highlight, any deeper submenu closes, and
 * a submenu row opens its submenu with nothing in it highlighted, as Base UI's hover does.
 */
export function menuPointAt(
  items: readonly MenuEntry[],
  path: MenuPath,
  depth: number,
  index: number
): MenuPath {
  const entry = menuLevel(items, path, depth)[index]
  if (
    (entry?.kind !== "item" && entry?.kind !== "submenu") ||
    entry.disabled === true
  )
    return path
  // Moving within a submenu's row, or onto the row whose submenu is open, keeps that submenu.
  if (path[depth] === index && path.length > depth + 1) return path
  const next = [...path.slice(0, depth), index]
  return entry.kind === "submenu" ? openSubmenu(items, next, false) : next
}

/** What the pointer's move to `next` waits for: leaving another row's open submenu, opening its own, or nothing. */
export function menuHoverWait(
  path: MenuPath,
  next: MenuPath,
  depth: number
): "leaving" | "opening" | null {
  if (path.length > depth + 1 && path[depth] !== next[depth]) return "leaving"
  return next.length > depth + 1 ? "opening" : null
}

/** The pointer leaving row `index` at `depth`: its highlight goes, unless the row's submenu is open. */
export function menuPointAway(
  path: MenuPath,
  depth: number,
  index: number
): MenuPath {
  if (path[depth] !== index || path.length > depth + 1) return path
  return [...path.slice(0, depth), null]
}
