import type { KeyboardPropsFor } from "./keys"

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
