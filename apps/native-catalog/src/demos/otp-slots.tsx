import React from "react"
import * as V from "@jackkkonggg/vega-native"

/** `length` slots in groups of `group`, with a separator between groups, as the gallery's code fields draw them. */
export function OtpSlots({
  length,
  group = length,
}: {
  length: number
  group?: number
}) {
  const groups = Array.from({ length: Math.ceil(length / group) }, (_, g) =>
    Array.from(
      { length: Math.min(group, length - g * group) },
      (_, i) => g * group + i
    )
  )
  return groups.map((slots, g) => (
    <React.Fragment key={g}>
      {g > 0 && <V.InputOTPSeparator />}
      <V.InputOTPGroup>
        {slots.map((index) => (
          <V.InputOTPSlot key={index} index={index} />
        ))}
      </V.InputOTPGroup>
    </React.Fragment>
  ))
}
