import type { ActivationState } from "./activation-model"

/**
 * One keyboard case for a single control. It starts focused in state `start`, presses `keys` in order and expects
 * state `expected`. A `disabled` control starts unfocused, since it can't take focus, so its keys go nowhere.
 */
export type ActivationCase = Readonly<{
  name: string
  start: ActivationState
  disabled?: boolean
  keys: readonly string[]
  expected: ActivationState
}>
