import {
  activates,
  pressedState,
  type ActivationKind,
  type ActivationState,
} from "./activation-model"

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

export function replayActivation(
  kind: ActivationKind,
  c: ActivationCase
): ActivationState {
  if (c.disabled) return c.start
  let state = c.start
  for (const key of c.keys)
    if (activates(kind, key)) state = pressedState(state)
  return state
}
