import type { ActivationCase } from "../activation/activation-cases"

/** Space toggles a focused switch; Enter is left to the surrounding form. */
export const switchKeyCases: readonly ActivationCase[] = [
  { name: "Space turns it on", start: false, keys: [" "], expected: true },
  { name: "Space turns it off", start: true, keys: [" "], expected: false },
  {
    name: "Enter changes nothing",
    start: false,
    keys: ["Enter"],
    expected: false,
  },
  {
    name: "A disabled switch ignores Space",
    start: false,
    disabled: true,
    keys: [" "],
    expected: false,
  },
]
