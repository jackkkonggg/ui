import type { ListOption, ListStepInput } from "../listbox/listbox-model"
import type { TypeaheadState } from "../menu/menu-model"
import { selectListKey, selectTriggerKey } from "./select-model"

export type SelectKeyCase = Readonly<{
  name: string
  fixture: string
  /** The value selected before the keys; none when absent. */
  value?: string
  /** Keys on the focused trigger, then on whatever holds focus, with pauses for typeahead timing. */
  steps: readonly ListStepInput[]
  open: boolean
  /** The highlighted option's value while open. */
  highlighted?: string
  /** The selected value after the keys. */
  selected: string | null
}>

export type SelectOutcome = Readonly<{
  open: boolean
  highlighted: string | undefined
  value: string | null
}>

/** Replays a case through the model, from focus on the closed trigger. */
export function replaySelectCase(
  c: SelectKeyCase,
  options: readonly ListOption[]
): SelectOutcome {
  let open = false
  let highlighted: string | undefined
  let value: string | null = c.value ?? null
  let typeahead: TypeaheadState | undefined
  let now = 0
  for (const step of c.steps) {
    if (typeof step !== "string") {
      if ("wait" in step) now += step.wait
      continue
    }
    if (open) {
      const result = selectListKey(options, highlighted, step, typeahead, now)
      typeahead = result.typeahead
      const { action } = result
      if (action.type === "highlight") highlighted = action.value
      else if (action.type === "choose") {
        value = action.value
        open = false
        highlighted = undefined
      } else if (action.type === "close") {
        open = false
        highlighted = undefined
      }
    } else {
      const result = selectTriggerKey(options, value, step, typeahead, now)
      typeahead = result.typeahead
      const { action } = result
      if (action.type === "open") {
        open = true
        highlighted = action.highlight
      } else if (action.type === "change") value = action.value
    }
  }
  return { open, highlighted: open ? highlighted : undefined, value }
}
