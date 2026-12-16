import type { ActivationCase } from "../activation/activation-cases"

/** A toggle is a button: Space and Enter both press it. */
export const toggleKeyCases: readonly ActivationCase[] = [
  { name: "Space presses it", start: false, keys: [" "], expected: true },
  { name: "Enter presses it", start: false, keys: ["Enter"], expected: true },
  {
    name: "Enter then Space releases it",
    start: false,
    keys: ["Enter", " "],
    expected: false,
  },
  {
    name: "A letter changes nothing",
    start: true,
    keys: ["a"],
    expected: true,
  },
  {
    name: "A disabled toggle ignores Enter",
    start: false,
    disabled: true,
    keys: ["Enter"],
    expected: false,
  },
]
