import type { ActivationCase } from "../activation/activation-cases"

/** Space toggles a focused checkbox; Enter is left to the surrounding form. */
export const checkboxKeyCases: readonly ActivationCase[] = [
  { name: "Space checks", start: false, keys: [" "], expected: true },
  {
    name: "Space again unchecks",
    start: false,
    keys: [" ", " "],
    expected: false,
  },
  {
    name: "Enter changes nothing",
    start: false,
    keys: ["Enter"],
    expected: false,
  },
  {
    name: "A letter changes nothing",
    start: true,
    keys: ["a"],
    expected: true,
  },
  {
    name: "Space checks an indeterminate checkbox",
    start: "indeterminate",
    keys: [" "],
    expected: true,
  },
  {
    name: "A disabled checkbox ignores Space",
    start: false,
    disabled: true,
    keys: [" "],
    expected: false,
  },
]
