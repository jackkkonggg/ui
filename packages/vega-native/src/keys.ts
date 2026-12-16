/**
 * Keyboard handling for the shared models. Keys use web `KeyboardEvent.key` names, the same vocabulary the vega-ui
 * models speak, so each platform only turns its own input into those names. `keys.macos.ts` claims them from AppKit.
 * Other platforms have no key events wired yet and get no props; a tvOS remote would map select to "Enter" and its
 * menu button to "Escape" here.
 */
export type KeyEvent = {
  nativeEvent: { key: string; shiftKey?: boolean }
  preventDefault(): void
  stopPropagation(): void
}

export type KeyboardProps = {
  onKeyDown?: (event: KeyEvent) => void
  keyDownEvents?: { key: string; shiftKey?: boolean }[]
  onKeyUp?: (event: KeyEvent) => void
  keyUpEvents?: { key: string; shiftKey?: boolean }[]
}

export type KeyOptions = {
  /** Keys that should also arrive with Shift held, like a slider's arrows. Tab always does. */
  withShift?: readonly string[]
  /** Called when one of `keys` is released. */
  onKeyUp?: (key: string) => void
}

export type KeyboardPropsFor = (
  keys: readonly string[],
  handle: (key: string, shift: boolean) => void,
  options?: KeyOptions
) => KeyboardProps

export const keyboardProps: KeyboardPropsFor = () => ({})

/** Lets a focused Pressable press on Space or Enter only where `allow` says so, as the activation model decides. */
export type PressKeyFilterFor = (
  allow: (key: string) => boolean
) => KeyboardProps

export const pressKeyFilter: PressKeyFilterFor = () => ({})

/**
 * Whether a press moves keyboard focus to what was pressed, as a click does on web. AppKit doesn't focus on click, so
 * macOS does it by hand; iOS has no keyboard focus to move, and a tvOS press lands where focus already is.
 */
export const pressFocuses: boolean = false

/** Whether Space and Enter reach a focused Pressable as presses, so a press may really be a key. */
export const keysPress: boolean = false
