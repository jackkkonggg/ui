/**
 * What the keyboard does in the lists and menus this package draws itself on React Native, as web's own menus do: which
 * row is highlighted next. Pure, so it is tested here and a host only draws the answer.
 */

/** An option the highlight can move over unless it is disabled. */
export type NavRow = Readonly<{ label: string; disabled: boolean }>

/** A key as the host reports it. */
export type NavKey = {
  key: string
  shiftKey?: boolean
  metaKey?: boolean
  ctrlKey?: boolean
  altKey?: boolean
}

export function landable(row: NavRow | undefined): boolean {
  return row !== undefined && !row.disabled
}

/**
 * The next option the highlight lands on from `from`, `by` one row down (1) or up (-1), skipping disabled ones. With
 * nothing highlighted, down goes to the first option and up to the last. At an end it stays.
 */
export function stepHighlight(
  rows: readonly NavRow[],
  from: number | null,
  by: 1 | -1
): number | null {
  if (from === null) return edgeHighlight(rows, by === 1 ? "first" : "last")
  for (let index = from + by; index >= 0 && index < rows.length; index += by)
    if (landable(rows[index])) return index
  return from
}

/** The first or last option the highlight can land on (Home and End). */
export function edgeHighlight(
  rows: readonly NavRow[],
  edge: "first" | "last"
): number | null {
  const indices = rows.map((_, index) => index)
  const ordered = edge === "first" ? indices : indices.reverse()
  return ordered.find((index) => landable(rows[index])) ?? null
}

/** How long typed letters keep adding to one search: Base UI's `TYPEAHEAD_RESET_MS`. */
export const TYPEAHEAD_RESET_MS = 500

/**
 * Type-ahead over the options' labels: each typed character extends the search while they come within
 * `TYPEAHEAD_RESET_MS`; the highlight moves to the next row whose label starts with it. Repeating one letter
 * cycles through the rows starting with that letter.
 */
export function createTypeahead(now: () => number = Date.now) {
  let typed = ""
  let last = Number.NEGATIVE_INFINITY
  return (
    rows: readonly NavRow[],
    from: number | null,
    character: string
  ): number | null => {
    const time = now()
    typed = time - last > TYPEAHEAD_RESET_MS ? character : typed + character
    last = time
    const repeated = [...typed].every((letter) => letter === typed[0])
    const search = (repeated ? character : typed).toLocaleLowerCase()
    // A new search or a repeated letter looks past the current row; a longer search may keep it.
    const start = from === null ? 0 : repeated ? from + 1 : from
    for (let offset = 0; offset < rows.length; offset += 1) {
      const index = (start + offset) % rows.length
      const row = rows[index]
      if (
        row !== undefined &&
        landable(row) &&
        row.label.toLocaleLowerCase().startsWith(search)
      )
        return index
    }
    return from
  }
}

export type Typeahead = ReturnType<typeof createTypeahead>

/** A character a key types into a type-ahead: one printable character with no command modifier. */
export function typedCharacter({
  key,
  metaKey,
  ctrlKey,
  altKey,
}: NavKey): string | null {
  if (metaKey === true || ctrlKey === true || altKey === true) return null
  return [...key].length === 1 && key !== " " ? key : null
}
