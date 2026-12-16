import {
  firstEnabled,
  listMove,
  listTypeahead,
  type ListOption,
} from "../listbox/listbox-model"
/**
 * Keyboard rules for Select, restating ui-sdk's `components/select/select-keyboard.js`. Pure: time comes in as `now`.
 */
import { typeaheadActive, type TypeaheadState } from "../menu/menu-model"

/** Keys a closed trigger handles, besides printable characters, which change the value without opening. */
export const selectTriggerKeys = [
  "ArrowDown",
  "ArrowUp",
  "Home",
  "End",
  "Enter",
  " ",
] as const

/** Keys an open list handles, besides printable characters for typeahead. */
export const selectListKeys = [
  "ArrowDown",
  "ArrowUp",
  "Home",
  "End",
  "PageUp",
  "PageDown",
  "Enter",
  " ",
  "Escape",
  "Tab",
] as const

export type SelectTriggerAction =
  /** Open with this option highlighted. */
  | { type: "open"; highlight: string | undefined }
  /** Change the value without opening, from typeahead on the closed trigger. */
  | { type: "change"; value: string }
  | { type: "none" }

export type SelectListAction =
  | { type: "highlight"; value: string }
  /** Choose an option: the value changes, the list closes and focus returns to the trigger. */
  | { type: "choose"; value: string }
  /** Close without changing the value, returning focus to the trigger. */
  | { type: "close" }
  | { type: "none" }

/** The option highlighted on opening: the selected one if enabled, otherwise the first enabled option. */
export function selectOpenHighlight(
  options: readonly ListOption[],
  value: string | null | undefined,
  focus: "selected" | "first" | "last" = "selected"
): string | undefined {
  if (focus === "first") return listMove(options, undefined, "first")
  if (focus === "last") return listMove(options, undefined, "last")
  const selected = options.find(
    (option) => option.value === value && !option.disabled
  )
  return selected?.value ?? firstEnabled(options)
}

/**
 * A key on the closed trigger. ArrowDown, ArrowUp, Enter and Space open on the selected option (ArrowUp does not jump
 * to the last one); Home and End open on the first and last. Typing picks a matching option straight away, and Space
 * extends a running query rather than opening.
 */
export function selectTriggerKey(
  options: readonly ListOption[],
  value: string | null | undefined,
  key: string,
  state: TypeaheadState | undefined,
  now: number
): { action: SelectTriggerAction; typeahead: TypeaheadState | undefined } {
  const live = typeaheadActive(state, now) ? state : undefined
  if (key === " " && live) {
    const found = listTypeahead(options, value ?? undefined, key, live, now)
    return {
      action:
        found.value !== undefined && found.value !== value
          ? { type: "change", value: found.value }
          : { type: "none" },
      typeahead: found.state,
    }
  }
  if (key === "Home" || key === "End")
    return {
      action: {
        type: "open",
        highlight: selectOpenHighlight(
          options,
          value,
          key === "Home" ? "first" : "last"
        ),
      },
      typeahead: live,
    }
  if (
    key === "ArrowDown" ||
    key === "ArrowUp" ||
    key === "Enter" ||
    key === " "
  )
    return {
      action: { type: "open", highlight: selectOpenHighlight(options, value) },
      typeahead: live,
    }
  if (key.length === 1) {
    const found = listTypeahead(options, value ?? undefined, key, live, now)
    return {
      action:
        found.value !== undefined && found.value !== value
          ? { type: "change", value: found.value }
          : { type: "none" },
      typeahead: found.state,
    }
  }
  return { action: { type: "none" }, typeahead: live }
}

/**
 * A key in the open list. Arrows wrap over enabled options; Home and PageUp jump to the first, End and PageDown to
 * the last. Enter and Space choose, Space first extending a running query that still matches. Escape and Tab close.
 */
export function selectListKey(
  options: readonly ListOption[],
  highlighted: string | undefined,
  key: string,
  state: TypeaheadState | undefined,
  now: number
): { action: SelectListAction; typeahead: TypeaheadState | undefined } {
  const live = typeaheadActive(state, now) ? state : undefined
  const done = (action: SelectListAction, next = live) => ({
    action,
    typeahead: next,
  })
  const move = (step: Parameters<typeof listMove>[2]) => {
    const value = listMove(options, highlighted, step)
    return done(value ? { type: "highlight", value } : { type: "none" })
  }
  switch (key) {
    case "ArrowDown":
      return move(1)
    case "ArrowUp":
      return move(-1)
    case "Home":
    case "PageUp":
      return move("first")
    case "End":
    case "PageDown":
      return move("last")
    case "Escape":
    case "Tab":
      return done({ type: "close" })
    case "Enter":
    case " ": {
      if (key === " " && live) {
        const found = listTypeahead(options, highlighted, key, live, now)
        if (found.value !== undefined)
          return done({ type: "highlight", value: found.value }, found.state)
      }
      return done(
        highlighted === undefined
          ? { type: "none" }
          : { type: "choose", value: highlighted },
        undefined
      )
    }
  }
  if (key.length === 1) {
    const found = listTypeahead(options, highlighted, key, live, now)
    return done(
      found.value === undefined
        ? { type: "none" }
        : { type: "highlight", value: found.value },
      found.state
    )
  }
  return done({ type: "none" })
}
