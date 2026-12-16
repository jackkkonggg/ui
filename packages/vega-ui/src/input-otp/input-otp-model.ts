/**
 * One-time-code editing, restated from web ui-sdk (`components/otp-input/otp-input-model` and the editing in
 * `otp-input-api`), which doesn't export it. One text field holds the code; its selection decides which slot reads as
 * active.
 *
 * - Typing a character that fits the pattern replaces the selection. Once a slot is filled, the next one is selected,
 *   so typing over a full code replaces one character at a time.
 * - A character that doesn't fit is ignored. A paste is cleaned (spaces and dashes removed, other scripts' digits read
 *   as 0–9) and ignored whole when it still doesn't fit; a paste longer than the code keeps its start.
 * - Left and Right select one slot at a time and stop at the ends, Home selects the first slot, End the slot after the
 *   last character. Right-to-left swaps Left and Right.
 * - Backspace and Delete edit as a text field does and leave a caret, not a selected slot.
 * - A change that fills every slot commits.
 */

export type OtpPattern = "digits" | "letters" | "alphanumeric" | RegExp

export type OtpSelection = Readonly<{ start: number; end: number }>

export type OtpState = Readonly<{
  value: string
  selection: OtpSelection
  /** Whether the last edit deleted, so the caret stays a caret. */
  afterDelete: boolean
}>

export type OtpOptions = Readonly<{
  pattern?: OtpPattern
  maxLength?: number
  direction?: "ltr" | "rtl"
}>

const presets = {
  digits: /^[0-9]$/,
  letters: /^[A-Za-z]$/,
  alphanumeric: /^[A-Za-z0-9]$/,
}

/** The keys a code field handles itself, beside typed characters. */
export const otpKeys = [
  "ArrowLeft",
  "ArrowRight",
  "Home",
  "End",
  "Backspace",
  "Delete",
] as const

function characterPattern(pattern: OtpPattern): RegExp {
  if (typeof pattern === "string") return presets[pattern]
  return new RegExp(
    `^(?:${pattern.source})$`,
    pattern.flags.replace(/[gy]/g, "")
  )
}

export function fitsOtpPattern(
  text: string,
  pattern: OtpPattern = "digits"
): boolean {
  const regexp = characterPattern(pattern)
  return Array.from(text).every((char) => regexp.test(char))
}

const decimalDigit = /\p{Nd}/u
function plainDigits(text: string): string {
  return text.replace(/\p{Nd}/gu, (digit) => {
    const code = digit.codePointAt(0)!
    let start = code
    while (decimalDigit.test(String.fromCodePoint(start - 1))) start--
    return String((code - start) % 10)
  })
}

/** A pasted or dropped code, cleaned, or `null` when it doesn't fit the pattern. */
export function cleanOtpCode(
  text: string,
  pattern: OtpPattern = "digits"
): string | null {
  const code = text.normalize("NFKC").replace(/[\s\u00A0\-\u2010-\u2015]/g, "")
  if (!code) return null
  if (fitsOtpPattern(code, pattern)) return code
  const plain = plainDigits(code)
  return fitsOtpPattern(plain, pattern) ? plain : null
}

/**
 * What a text field's change becomes: `next` when it fits, otherwise `next` cleaned as a paste, otherwise `previous`.
 * For hosts whose text field edits on its own, like React Native's.
 */
export function acceptOtpText(
  previous: string,
  next: string,
  { pattern = "digits", maxLength = 6 }: OtpOptions = {}
): string {
  if (next === previous) return previous
  if (next.length <= maxLength && fitsOtpPattern(next, pattern)) return next
  const cleaned = cleanOtpCode(next, pattern)
  return cleaned && cleaned.length <= maxLength ? cleaned : previous
}

/** Whether changing the code from `previous` to `next` commits it: the change fills every slot. */
export function otpCommits(
  previous: string,
  next: string,
  maxLength = 6
): boolean {
  return next !== previous && next.length === maxLength
}

/** Where the selection goes when the field takes focus. */
export function otpFocusSelection(length: number, maxLength = 6): OtpSelection {
  return length >= maxLength
    ? { start: maxLength - 1, end: maxLength }
    : { start: length, end: length }
}

export function otpFocus(value: string, options: OtpOptions = {}): OtpState {
  return {
    value,
    selection: otpFocusSelection(value.length, options.maxLength ?? 6),
    afterDelete: false,
  }
}

function slotSelection(
  caret: OtpSelection,
  previous: OtpSelection,
  length: number,
  maxLength: number
): OtpSelection | null {
  const at = caret.start
  if (caret.start !== caret.end || length === 0) return null
  if (at === length && length < maxLength) return null
  if (at >= maxLength) return { start: maxLength - 1, end: maxLength }
  if (at === 0) return { start: 0, end: 1 }
  const backward = at < previous.end
  const wasInserting =
    previous.start === previous.end && previous.start < maxLength
  const index = backward && !wasInserting ? at - 1 : at
  return { start: index, end: index + 1 }
}

function keySelection(
  key: string,
  selection: OtpSelection,
  length: number,
  maxLength: number,
  rtl: boolean
): OtpSelection | null {
  const forward = rtl ? "ArrowLeft" : "ArrowRight"
  const backward = rtl ? "ArrowRight" : "ArrowLeft"
  const end = otpFocusSelection(length, maxLength)
  if (key === "Home") return length ? { start: 0, end: 1 } : end
  if (key === "End") return end
  if (key === backward) {
    const collapsedOrOne =
      selection.start === selection.end || selection.end - selection.start === 1
    const index = Math.max(0, selection.start - (collapsedOrOne ? 1 : 0))
    return length ? { start: index, end: index + 1 } : end
  }
  if (key === forward) {
    const index =
      selection.start === selection.end ? selection.start : selection.start + 1
    return index < length ? { start: index, end: index + 1 } : end
  }
  return null
}

/** The state after the text field's own edit put the caret at `caret`. */
function edited(
  state: OtpState,
  value: string,
  caret: number,
  maxLength: number,
  deleting: boolean
): OtpState {
  const at = { start: caret, end: caret }
  if (deleting) return { value, selection: at, afterDelete: true }
  return {
    value,
    selection:
      slotSelection(at, state.selection, value.length, maxLength) ?? at,
    afterDelete: false,
  }
}

function insertCode(
  value: string,
  selection: OtpSelection,
  text: string,
  maxLength: number
): string {
  if (text.length >= maxLength) return text.slice(0, maxLength)
  return (
    value.slice(0, selection.start) +
    text +
    value.slice(selection.end)
  ).slice(0, maxLength)
}

/** The state after a paste. Cleaned text replaces the selection, and the caret ends after the code. */
export function otpPaste(
  state: OtpState,
  text: string,
  options: OtpOptions = {}
): OtpState {
  const { pattern = "digits", maxLength = 6 } = options
  const code = cleanOtpCode(text, pattern)
  if (!code) return state
  const next = insertCode(state.value, state.selection, code, maxLength)
  if (next === state.value) return state
  return edited(state, next, next.length, maxLength, false)
}

/**
 * The state after `key` on the focused field: a typed character, an arrow, Home, End, Backspace or Delete. Returns
 * `state` itself for anything else.
 */
export function otpKey(
  state: OtpState,
  key: string,
  options: OtpOptions = {}
): OtpState {
  const { pattern = "digits", maxLength = 6, direction = "ltr" } = options
  const { value, selection } = state
  const moved = keySelection(
    key,
    selection,
    value.length,
    maxLength,
    direction === "rtl"
  )
  if (moved) return { value, selection: moved, afterDelete: false }
  if (key === "Backspace" || key === "Delete") {
    let { start, end } = selection
    if (start === end && key === "Backspace") start = Math.max(0, start - 1)
    if (start === end && key === "Delete") end = Math.min(value.length, end + 1)
    if (start === end) return state
    return edited(
      state,
      value.slice(0, start) + value.slice(end),
      start,
      maxLength,
      true
    )
  }
  if (Array.from(key).length !== 1) return state
  // A character that doesn't fit goes through the paste cleanup, which may read a full-width digit as an ASCII one.
  if (!fitsOtpPattern(key, pattern)) return otpPaste(state, key, options)
  const next =
    value.slice(0, selection.start) + key + value.slice(selection.end)
  if (next.length > maxLength) return state
  return edited(state, next, selection.start + key.length, maxLength, false)
}

/** Draws the slots as text, for cases: `12[3]_` has slot 2 selected and slot 3 empty. */
export function otpSlotsText(
  value: string,
  maxLength: number,
  selection: OtpSelection | null
): string {
  let text = ""
  for (let index = 0; index < maxLength; index++) {
    const char = value[index] ?? "_"
    const active =
      !!selection &&
      (selection.start === selection.end
        ? index === selection.start
        : index >= selection.start && index < selection.end)
    text += active ? `[${char}]` : char
  }
  return text
}
