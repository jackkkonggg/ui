/**
 * Highlight movement shared by Select, Combobox and Command, the three option lists. It restates ui-sdk's internal
 * `foundation/lists` behaviour; each component's contract cases check it against the real web component. Pure: no
 * DOM and no React Native.
 *
 * Unlike a menu, an option list never highlights a disabled option: arrows, ends, pages and typeahead all skip it.
 */
import { typeahead, type TypeaheadState } from "../menu/menu-model"

export type ListOption = Readonly<{
  value: string
  /** What typeahead and filtering match. */
  label: string
  disabled?: boolean
}>

/** One arrow step, a jump to an end, or a page of `listPageSize` options. */
export type ListStep = 1 | -1 | "first" | "last" | "page-down" | "page-up"

export const listPageSize = 10

/**
 * The option a step highlights among the enabled options. Arrows wrap; pages stop at the ends. With nothing
 * highlighted, a forward step starts at the first enabled option and a backward one at the last.
 */
export function listMove(
  options: readonly ListOption[],
  highlighted: string | undefined,
  step: ListStep
): string | undefined {
  const enabled = options.filter((option) => !option.disabled)
  if (!enabled.length) return undefined
  const last = enabled.length - 1
  const index = enabled.findIndex((option) => option.value === highlighted)
  const forward = step === 1 || step === "last" || step === "page-down"
  let next: number
  if (step === "first") next = 0
  else if (step === "last") next = last
  else if (index === -1) next = forward ? 0 : last
  else if (step === "page-down") next = Math.min(index + listPageSize, last)
  else if (step === "page-up") next = Math.max(index - listPageSize, 0)
  else next = (index + step + enabled.length) % enabled.length
  return enabled[next].value
}

/** The first enabled option, which a list highlights when it opens or its filter changes. */
export const firstEnabled = (options: readonly ListOption[]) =>
  options.find((option) => !option.disabled)?.value

/**
 * Typeahead over the enabled options only, starting from `current`. Returns the matched value, or undefined with the
 * query kept running.
 */
export function listTypeahead(
  options: readonly ListOption[],
  current: string | undefined,
  key: string,
  state: TypeaheadState | undefined,
  now: number
): { state: TypeaheadState | undefined; value: string | undefined } {
  const enabled = options.filter((option) => !option.disabled)
  const found = typeahead(
    state,
    key,
    enabled.map((option) => option.label),
    enabled.findIndex((option) => option.value === current),
    now
  )
  return {
    state: found.state,
    value: found.index === -1 ? undefined : enabled[found.index].value,
  }
}

/** A key name as `KeyboardEvent.key` spells it, text typed into a search field, or a pause in milliseconds. */
export type ListStepInput =
  | string
  | Readonly<{ type: string }>
  | Readonly<{ wait: number }>
