import type { KeyboardPropsFor } from "./keys"
import { recordKey } from "./motion-input"

/** Claims `keys` from AppKit, which delivers only the registered ones. */
export const keyboardProps: KeyboardPropsFor = (keys, handle) => ({
  keyDownEvents: keys.map((key) => ({ key })),
  onKeyDown: (event) => {
    const { key } = event.nativeEvent
    if (!keys.includes(key)) return
    recordKey()
    event.preventDefault()
    event.stopPropagation()
    handle(key)
  },
})

export const pressFocuses: boolean = true

export const rovingTabStop: boolean = true
