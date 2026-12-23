import { FocusRing, type FocusRingTone } from "./focus-ring"

/** Web: the ring for a control of the app's own, which the browser shows. `handlers` go on the control. */
export function useFocusRing(tone?: FocusRingTone) {
  const handlers: { onFocus?: () => void; onBlur?: () => void } = {}
  return { ring: <FocusRing tone={tone} />, handlers }
}
