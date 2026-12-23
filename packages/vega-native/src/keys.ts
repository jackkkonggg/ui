/**
 * Keyboard handling for the shared models. Keys use web `KeyboardEvent.key` names, the same vocabulary the vega-ui
 * models speak, so each platform only turns its own input into those names. `keys.macos.ts` claims them from AppKit.
 * Other platforms have no key events wired yet and get no props.
 */
export type KeyboardPropsFor = (
  keys: readonly string[],
  handle: (key: string) => void
) => {
  onKeyDown?: (event: {
    nativeEvent: { key: string }
    preventDefault(): void
    stopPropagation(): void
  }) => void
  keyDownEvents?: { key: string }[]
}

export const keyboardProps: KeyboardPropsFor = () => ({})

/**
 * Whether a press moves keyboard focus to what was pressed, as a click does on web. AppKit doesn't focus on click, so
 * macOS does it by hand; iOS has no keyboard focus to move.
 */
export const pressFocuses: boolean = false

/**
 * Whether Tab stops at one item of a roving group (a tab list) and the arrows move between them, as on web. Off where
 * the platform moves focus itself: iOS reads every item.
 */
export const rovingTabStop: boolean = false
