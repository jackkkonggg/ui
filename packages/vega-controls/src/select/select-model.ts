import {
  edgeHighlight,
  stepHighlight,
  typedCharacter,
  type NavKey,
  type NavRow,
  type Typeahead,
} from "../list-keys"
import type { SelectOption } from "./select.types"

function selectRows(options: readonly SelectOption[]): NavRow[] {
  return options.map((option) => ({
    label: option.label,
    disabled: option.disabled === true,
  }))
}

/** What a key did to an open select list: the new highlight, and the value chosen or the reason it closed. */
export type SelectOutcome = {
  highlighted: number | null
  choose?: string
  close?: "Escape" | "Tab"
}

/**
 * A key pressed while a select list has focus, as Base UI's select: ↓ ↑ Home End move the highlight without
 * wrapping, letters type ahead, Return or Space chooses the highlighted option, Escape and Tab close the list.
 */
export function selectKey(
  options: readonly SelectOption[],
  highlighted: number | null,
  key: NavKey,
  typeahead: Typeahead
): SelectOutcome {
  const rows = selectRows(options)
  switch (key.key) {
    case "ArrowDown":
      return { highlighted: stepHighlight(rows, highlighted, 1) }
    case "ArrowUp":
      return { highlighted: stepHighlight(rows, highlighted, -1) }
    case "Home":
      return { highlighted: edgeHighlight(rows, "first") }
    case "End":
      return { highlighted: edgeHighlight(rows, "last") }
    case "Escape":
    case "Tab":
      return { highlighted, close: key.key }
    case "Enter":
    case " ": {
      const option = highlighted === null ? undefined : options[highlighted]
      return option === undefined || option.disabled === true
        ? { highlighted }
        : { highlighted, choose: option.value }
    }
  }
  const character = typedCharacter(key)
  return character === null
    ? { highlighted }
    : { highlighted: typeahead(rows, highlighted, character) }
}

/** Where a select list opens its highlight: on the chosen option, as Base UI's select does. */
export function selectOpened(
  options: readonly SelectOption[],
  value: string
): number | null {
  const index = options.findIndex((option) => option.value === value)
  return index >= 0 && options[index]?.disabled !== true ? index : null
}

/** The label a select's trigger shows: the chosen option's, or the select's own name when nothing matches. */
export function selectedLabel(
  options: readonly SelectOption[],
  value: string,
  fallback: string
): string {
  return options.find((option) => option.value === value)?.label ?? fallback
}
