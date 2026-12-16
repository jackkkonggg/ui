import {
  firstEnabled,
  listMove,
  type ListOption,
} from "../listbox/listbox-model"
/**
 * Filtering and keyboard rules for a single-value Combobox, restating ui-sdk's `components/combobox` and
 * `foundation/lists/listbox.js`. Focus stays in the text field; the list highlight moves underneath it. Pure.
 */
import { foldLabel } from "../menu/menu-model"

export type ComboboxFilter = "contains" | "startsWith"

export type ComboboxState = Readonly<{
  open: boolean
  /** The field's text. */
  query: string
  highlighted: string | undefined
  value: string | null
}>

export type ComboboxOptions = Readonly<{
  filter?: ComboboxFilter
  /** Highlight the first match whenever the text changes. Off by default, as on web. */
  autoHighlight?: boolean
}>

/** Keys the field handles while typing. Home and End stay with the text caret. */
export const comboboxKeys = [
  "ArrowDown",
  "ArrowUp",
  "PageDown",
  "PageUp",
  "Enter",
  "Escape",
  "Tab",
] as const

/** Whether `label` matches `query`, ignoring case, accents and surrounding spaces. An empty query matches all. */
export function comboboxMatches(
  label: string,
  query: string,
  filter: ComboboxFilter = "contains"
): boolean {
  const needle = foldLabel(query.trim())
  if (!needle) return true
  const haystack = foldLabel(label)
  return filter === "startsWith"
    ? haystack.trimStart().startsWith(needle)
    : haystack.includes(needle)
}

const labelOf = (options: readonly ListOption[], value: string | null) =>
  options.find((option) => option.value === value)?.label

/**
 * The options the list shows. Text equal to the selected option's label shows every option, so a filled field opens
 * on the whole list.
 */
export function comboboxVisible<Option extends ListOption>(
  options: readonly Option[],
  state: Pick<ComboboxState, "query" | "value">,
  filter: ComboboxFilter = "contains"
): readonly Option[] {
  if (state.value !== null && state.query === labelOf(options, state.value))
    return options
  return options.filter((option) =>
    comboboxMatches(option.label, state.query, filter)
  )
}

/** The field's starting state: closed, showing the selected option's label. */
export function comboboxInitial(
  options: readonly ListOption[],
  value: string | null = null
): ComboboxState {
  return {
    open: false,
    query: labelOf(options, value) ?? "",
    highlighted: undefined,
    value,
  }
}

/** Typing replaces the field's text and opens the list. The highlight clears unless `autoHighlight` is on. */
export function comboboxType(
  options: readonly ListOption[],
  state: ComboboxState,
  query: string,
  { filter, autoHighlight = false }: ComboboxOptions = {}
): ComboboxState {
  const next = { ...state, open: true, query }
  return {
    ...next,
    highlighted: autoHighlight
      ? firstEnabled(comboboxVisible(options, next, filter))
      : undefined,
  }
}

/**
 * A key in the field. Returns the next state and, when an option was chosen, its value.
 *
 * - ArrowDown and ArrowUp open a closed list on its first or last enabled option, then move and wrap.
 * - PageDown and PageUp move ten options and stop at the ends.
 * - Enter chooses the highlighted option, or else an enabled option whose label equals the text.
 * - Escape and Tab close and put back the selected option's label, or clear the text.
 */
export function comboboxKey(
  options: readonly ListOption[],
  state: ComboboxState,
  key: string,
  { filter }: ComboboxOptions = {}
): { state: ComboboxState; chose?: string } {
  const visible = comboboxVisible(options, state, filter)
  const restore = (): ComboboxState => ({
    ...state,
    open: false,
    highlighted: undefined,
    query: labelOf(options, state.value) ?? "",
  })
  const choose = (value: string) => ({
    state: {
      open: false,
      query: labelOf(options, value) ?? "",
      highlighted: undefined,
      value,
    },
    chose: value,
  })
  switch (key) {
    case "ArrowDown":
    case "ArrowUp": {
      const step = key === "ArrowDown" ? 1 : -1
      if (!state.open) {
        const open = { ...state, open: true }
        return {
          state: {
            ...open,
            highlighted: listMove(
              comboboxVisible(options, open, filter),
              undefined,
              step === 1 ? "first" : "last"
            ),
          },
        }
      }
      return {
        state: {
          ...state,
          highlighted:
            listMove(visible, state.highlighted, step) ?? state.highlighted,
        },
      }
    }
    case "PageDown":
    case "PageUp":
      if (!state.open) return { state }
      return {
        state: {
          ...state,
          highlighted:
            listMove(
              visible,
              state.highlighted,
              key === "PageDown" ? "page-down" : "page-up"
            ) ?? state.highlighted,
        },
      }
    case "Enter": {
      if (!state.open) return { state }
      if (state.highlighted !== undefined) return choose(state.highlighted)
      const text = foldLabel(state.query.trim())
      const exact = text
        ? visible.find(
            (option) => !option.disabled && foldLabel(option.label) === text
          )
        : undefined
      return exact ? choose(exact.value) : { state }
    }
    case "Escape":
    case "Tab":
      return { state: state.open ? restore() : state }
  }
  return { state }
}
