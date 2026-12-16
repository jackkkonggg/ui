import type { KeyboardPropsFor, PressKeyFilterFor } from "./keys"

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
      event.preventDefault()
      event.stopPropagation()
      handle(key, Boolean(shiftKey))
    },
    ...(onKeyUp && {
      keyUpEvents: events,
      onKeyUp: (event) => {
        const { key } = event.nativeEvent
        if (!keys.includes(key)) return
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
    if (!allow(event.nativeEvent.key)) event.preventDefault()
  },
})

export const pressFocuses: boolean = true

export const keysPress: boolean = true
