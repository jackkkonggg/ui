import { useState } from "react"

/** A controlled or uncontrolled value, as the contracts' `value`/`defaultValue` and `checked`/`defaultChecked` pairs describe. */
export function useControllableState<T>(
  value: T | undefined,
  defaultValue: T,
  onChange: ((next: T) => void) | undefined
) {
  const [own, setOwn] = useState(defaultValue)
  const current = value === undefined ? own : value
  return [
    current,
    (next: T) => {
      if (value === undefined) setOwn(next)
      onChange?.(next)
    },
  ] as const
}
