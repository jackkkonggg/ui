import type { ListOption, ListStepInput } from "../listbox/listbox-model"
import {
  comboboxInitial,
  comboboxKey,
  comboboxType,
  comboboxVisible,
  type ComboboxFilter,
} from "./combobox-model"

export type ComboboxKeyCase = Readonly<{
  name: string
  fixture: string
  /** The value selected before the steps; none when absent. */
  value?: string
  autoHighlight?: boolean
  filter?: ComboboxFilter
  /** Keys and typed text in the focused field. Typed text is added to what the field already holds. */
  steps: readonly ListStepInput[]
  open: boolean
  highlighted?: string
  selected: string | null
  /** The field's text after the steps. */
  query: string
  /** The values the open list shows, in order. Checked only when given. */
  shown?: readonly string[]
}>

export type ComboboxOutcome = Readonly<{
  open: boolean
  highlighted: string | undefined
  selected: string | null
  query: string
  shown: readonly string[]
}>

/** Replays a case through the model, from focus in the closed field. */
export function replayComboboxCase(
  c: ComboboxKeyCase,
  options: readonly ListOption[]
): ComboboxOutcome {
  const settings = { filter: c.filter, autoHighlight: c.autoHighlight }
  let state = comboboxInitial(options, c.value ?? null)
  for (const step of c.steps) {
    if (typeof step === "string")
      state = comboboxKey(options, state, step, settings).state
    else if ("type" in step)
      state = comboboxType(options, state, state.query + step.type, settings)
  }
  return {
    open: state.open,
    highlighted: state.open ? state.highlighted : undefined,
    selected: state.value,
    query: state.query,
    shown: state.open
      ? comboboxVisible(options, state, c.filter).map((option) => option.value)
      : [],
  }
}
