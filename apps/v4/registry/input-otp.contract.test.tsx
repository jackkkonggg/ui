// @vitest-environment jsdom

import type * as React from "react"
import { act } from "react"
import type { Conforms, Expect } from "@jackkkonggg/vega-ui/conformance"
import {
  otpCaseLength,
  type InputOTPGroupProps,
  type InputOTPProps,
  type InputOTPSeparatorProps,
  type InputOTPSlotProps,
} from "@jackkkonggg/vega-ui/input-otp"
import { otpKeyCases } from "@jackkkonggg/vega-ui/input-otp/contract-cases"
import { describe, expect, it } from "vitest"

import {
  InputOTP,
  InputOTPGroup,
  type InputOTPSeparator,
  InputOTPSlot,
} from "./bases/ui-sdk/ui/input-otp"
import {
  editTextOnWeb,
  installContractHarness,
  mountOnWeb,
} from "./contract-harness"

type Props<T> = T extends React.JSXElementConstructor<infer P> ? P : never

export type WebInputOTPMeetsContract = [
  Expect<Conforms<Props<typeof InputOTP>, InputOTPProps>>,
  Expect<Conforms<Props<typeof InputOTPGroup>, InputOTPGroupProps>>,
  Expect<Conforms<Props<typeof InputOTPSlot>, InputOTPSlotProps>>,
  Expect<Conforms<Props<typeof InputOTPSeparator>, InputOTPSeparatorProps>>,
]

installContractHarness()

/** Draws the slots as `otpSlotsText` does: the active slot in brackets, `_` for an empty one. */
function slotsText(host: HTMLElement) {
  return [...host.querySelectorAll(".cn-input-otp-slot")]
    .map((slot) => {
      const char = slot.textContent || "_"
      return slot.getAttribute("data-active") === "true" ? `[${char}]` : char
    })
    .join("")
}

describe("web InputOTP meets the InputOTP editing contract", () => {
  it.each(otpKeyCases)("$name", async (c) => {
    const changes: string[] = []
    const commits: string[] = []
    const host = await mountOnWeb(
      <InputOTP
        maxLength={otpCaseLength}
        pattern={c.pattern}
        defaultValue={c.value}
        aria-label="code"
        onValueChange={(value) => changes.push(value)}
        onValueCommit={(value) => commits.push(value)}
      >
        <InputOTPGroup>
          {Array.from({ length: otpCaseLength }, (_, index) => (
            <InputOTPSlot key={index} index={index} />
          ))}
        </InputOTPGroup>
      </InputOTP>,
      c.direction
    )
    const field = host.querySelector<HTMLInputElement>('[aria-label="code"]')!
    await act(async () => field.focus())
    for (const step of c.steps) await editTextOnWeb(step)
    expect({ slots: slotsText(host), changes, commits }).toEqual({
      slots: c.slots,
      changes: c.changes,
      commits: c.commits,
    })
  })
})
