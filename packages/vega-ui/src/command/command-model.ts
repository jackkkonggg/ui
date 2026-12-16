/**
 * Filtering and keyboard rules for Command, restating ui-sdk's `components/command/command-api.js`. The list is
 * always shown; focus stays in the search field and the highlight moves underneath it. Pure: the fuzzy scorer is
 * passed in, so hosts use ui-sdk's `fuzzyScore` from `@ui-sdk/core/text-match` and tests can too.
 */
import {
  firstEnabled,
  listMove,
  type ListOption,
} from "../listbox/listbox-model"

export type CommandOption = ListOption &
  Readonly<{
    /** Items with the same group render under one heading, which hides when none of its items match. */
    group?: string
    /** Other words the search matches, at slightly lower weight than the label. */
    keywords?: readonly string[]
  }>

/** How well `text` matches `query`: 0 for no match, up to 1. ui-sdk's `fuzzyScore` has this shape. */
export type CommandScore = (text: string, query: string) => number

export type CommandState = Readonly<{
  query: string
  highlighted: string | undefined
}>

/** Keys the search field handles. Home and End stay with the text caret. */
export const commandKeys = [
  "ArrowDown",
  "ArrowUp",
  "PageDown",
  "PageUp",
  "Enter",
  "Escape",
] as const

/** An option's best score: its label, or a keyword at 95% weight. */
export function commandOptionScore(
  option: CommandOption,
  query: string,
  score: CommandScore
): number {
  let best = score(option.label, query)
  for (const keyword of option.keywords ?? [])
    best = Math.max(best, score(keyword, query) * 0.95)
  return best
}

/**
 * The options that match, in their written order: web ranks only data-driven lists, and a list of written items
 * keeps its order. Disabled options still show but never take the highlight.
 */
export function commandVisible<Option extends CommandOption>(
  options: readonly Option[],
  query: string,
  score: CommandScore
): readonly Option[] {
  if (!query.trim()) return options
  return options.filter(
    (option) => commandOptionScore(option, query, score) > 0
  )
}

/** The groups that keep a heading: those with at least one visible option. */
export function commandGroups(
  visible: readonly CommandOption[]
): readonly string[] {
  const groups: string[] = []
  for (const option of visible)
    if (option.group !== undefined && !groups.includes(option.group))
      groups.push(option.group)
  return groups
}

/** The starting state: an empty search with the first enabled option highlighted. */
export function commandInitial(
  options: readonly CommandOption[]
): CommandState {
  return { query: "", highlighted: firstEnabled(options) }
}

/** Typing replaces the search text and highlights the first enabled match. */
export function commandType(
  options: readonly CommandOption[],
  query: string,
  score: CommandScore
): CommandState {
  return {
    query,
    highlighted: firstEnabled(commandVisible(options, query, score)),
  }
}

/**
 * A key in the search field. Returns the next state and, when Enter ran an option, its value.
 *
 * - ArrowDown and ArrowUp move over enabled matches and wrap; PageDown and PageUp move ten and stop at the ends.
 * - Enter runs the highlighted option.
 * - Escape clears the search first. With nothing to clear it does nothing, leaving Escape to a dialog around the
 *   list.
 */
export function commandKey(
  options: readonly CommandOption[],
  state: CommandState,
  key: string,
  score: CommandScore
): { state: CommandState; ran?: string; handled: boolean } {
  const visible = commandVisible(options, state.query, score)
  const step =
    key === "ArrowDown"
      ? 1
      : key === "ArrowUp"
        ? -1
        : key === "PageDown"
          ? "page-down"
          : key === "PageUp"
            ? "page-up"
            : undefined
  if (step !== undefined)
    return {
      state: {
        ...state,
        highlighted:
          listMove(visible, state.highlighted, step) ?? state.highlighted,
      },
      handled: true,
    }
  if (key === "Enter")
    return state.highlighted === undefined
      ? { state, handled: true }
      : { state, ran: state.highlighted, handled: true }
  if (key === "Escape") {
    if (!state.query) return { state, handled: false }
    return { state: commandType(options, "", score), handled: true }
  }
  return { state, handled: false }
}
