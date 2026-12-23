import {
  keyboardInput,
  useReducedMotion,
} from "@jackkkonggg/vega-native/controls"

/** Whether a control's own parts change at once: a key press made the change, or the system asks for less motion. */
export function useStill() {
  const reduced = useReducedMotion()
  return keyboardInput() || reduced
}
