// @vitest-environment jsdom

import { act } from "react"
import {
  otpCaseLength,
  otpKeyCases,
} from "@jackkkonggg/vega-ui/input-otp/contract-cases"
import { describe, expect, it } from "vitest"

import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "./bases/ui-sdk/ui/input-otp"
import {
  editTextOnWeb,
  installContractHarness,
  mountOnWeb,
} from "./contract-harness"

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
