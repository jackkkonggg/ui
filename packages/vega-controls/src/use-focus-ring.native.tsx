import { useState } from "react"

import { FocusRing, type FocusRingTone } from "./focus-ring"

/** React Native: the ring for a control of the app's own, shown while `handlers`, on the control, say it has the keyboard. */
export function useFocusRing(tone?: FocusRingTone) {
  const [focused, setFocused] = useState(false)
  return {
    ring: <FocusRing tone={tone} visible={focused} />,
    handlers: {
      onFocus: () => setFocused(true),
      onBlur: () => setFocused(false),
    },
  }
}
