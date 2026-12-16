/**
 * What a key does to a focused single control: a checkbox, a switch or a toggle button. Measured from web ui-sdk:
 * checkboxes and switches change on Space only, because ui-sdk keeps Enter for submitting the surrounding form, while
 * a toggle is an ordinary button and both Space and Enter press it. A disabled control can't take focus, so no key
 * reaches it.
 */

export type ActivationKind = "checkbox" | "switch" | "toggle"

/** A control's state: `"indeterminate"` applies to checkboxes only. */
export type ActivationState = boolean | "indeterminate"

export const activationKeys = {
  checkbox: [" "],
  switch: [" "],
  toggle: [" ", "Enter"],
} as const satisfies Record<ActivationKind, readonly string[]>

export function activates(kind: ActivationKind, key: string): boolean {
  return (activationKeys[kind] as readonly string[]).includes(key)
}

/** The state a press leads to. Pressing an indeterminate checkbox checks it. */
export function pressedState(state: ActivationState): boolean {
  return state !== true
}
