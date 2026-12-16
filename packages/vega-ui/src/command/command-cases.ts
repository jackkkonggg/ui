import type { ListStepInput } from "../listbox/listbox-model"
import {
  commandGroups,
  commandInitial,
  commandKey,
  commandType,
  commandVisible,
  type CommandOption,
  type CommandScore,
} from "./command-model"

export type CommandKeyCase = Readonly<{
  name: string
  fixture: string
  /** Keys and typed text in the focused search field. Typed text is added to the current search. */
  steps: readonly ListStepInput[]
  highlighted: string | undefined
  query: string
  /** The values shown, in order. Checked only when given. */
  shown?: readonly string[]
  /** Group headings still shown. Checked only when given. */
  groups?: readonly string[]
  /** Options Enter ran, in order. */
  ran?: readonly string[]
}>

export type CommandOutcome = Readonly<{
  highlighted: string | undefined
  query: string
  shown: readonly string[]
  groups: readonly string[]
  ran: readonly string[]
}>

/** Replays a case through the model, from focus in the search field. */
export function replayCommandCase(
  c: CommandKeyCase,
  options: readonly CommandOption[],
  score: CommandScore
): CommandOutcome {
  let state = commandInitial(options)
  const ran: string[] = []
  for (const step of c.steps) {
    if (typeof step === "string") {
      const result = commandKey(options, state, step, score)
      state = result.state
      if (result.ran !== undefined) ran.push(result.ran)
    } else if ("type" in step)
      state = commandType(options, state.query + step.type, score)
  }
  const visible = commandVisible(options, state.query, score)
  return {
    highlighted: state.highlighted,
    query: state.query,
    shown: visible.map((option) => option.value),
    groups: commandGroups(visible),
    ran,
  }
}
