import type {
  KeyboardPropsFor,
  PressKeyFilterFor,
  SecondaryPressPropsFor,
} from "./keys"
import { recordKey, recordPointer } from "./motion-input"

/**
 * Claims `keys` from AppKit. It delivers only the registered combinations, so Tab always registers Shift+Tab too, and
 * `withShift` lists other keys that should also arrive with Shift held.
 */
export const keyboardProps: KeyboardPropsFor = (
  keys,
  handle,
  { withShift = [], onKeyUp } = {}
) => {
  const events = keys.flatMap((key) =>
    key === "Tab" || withShift.includes(key)
      ? [{ key }, { key, shiftKey: true }]
      : [{ key }]
  )
  return {
    keyDownEvents: events,
    onKeyDown: (event) => {
      const { key, shiftKey } = event.nativeEvent
      if (!keys.includes(key)) return
      recordKey()
      event.preventDefault()
      event.stopPropagation()
      handle(key, Boolean(shiftKey))
    },
    ...(onKeyUp && {
      keyUpEvents: events,
      onKeyUp: (event) => {
        const { key } = event.nativeEvent
        if (!keys.includes(key)) return
        recordKey()
        event.preventDefault()
        event.stopPropagation()
        onKeyUp(key)
      },
    }),
  }
}

/** AppKit presses a focused Pressable on both Space and Enter; this swallows the ones `allow` rejects. */
export const pressKeyFilter: PressKeyFilterFor = (allow) => ({
  keyDownEvents: [{ key: " " }, { key: "Enter" }],
  onKeyDown: (event) => {
    recordKey()
    if (!allow(event.nativeEvent.key)) event.preventDefault()
  },
})

export const pressFocuses: boolean = true

export const keysPress: boolean = true

export const rovingTabStop: boolean = true

export const menuFocusesItems: boolean = true

export const contextMenuHint: string = "Right click for options"

/** react-native-macos reports a right click as an auxiliary click with button 2. */
export const secondaryPressProps: SecondaryPressPropsFor = (open) => ({
  onAuxClick: ({
    nativeEvent,
  }: {
    nativeEvent: { button: number; clientX: number; clientY: number }
  }) => {
    if (nativeEvent.button === 2) {
      recordPointer()
      open({ x: nativeEvent.clientX, y: nativeEvent.clientY })
    }
  },
})
