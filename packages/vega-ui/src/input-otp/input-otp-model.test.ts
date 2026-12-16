import { describe, expect, it } from "vitest"

import { replayOtpCase } from "./input-otp-cases"
import { otpKeyCases } from "./input-otp-contract-cases"
import {
  acceptOtpText,
  cleanOtpCode,
  otpCommits,
  otpFocus,
  otpKey,
} from "./input-otp-model"

describe("the InputOTP model meets its editing contract", () => {
  it.each(otpKeyCases)("$name", (c) => {
    expect(replayOtpCase(c)).toEqual({
      slots: c.slots,
      changes: c.changes,
      commits: c.commits,
    })
  })
})

describe("cleanOtpCode", () => {
  it("reads full-width and other scripts' digits as ASCII", () => {
    expect(cleanOtpCode("１２３")).toBe("123")
    expect(cleanOtpCode("٤٥٦")).toBe("456")
  })

  it("drops spaces and dashes, and rejects what still doesn't fit", () => {
    expect(cleanOtpCode(" 12 – 34 ")).toBe("1234")
    expect(cleanOtpCode("12ab")).toBeNull()
    expect(cleanOtpCode("--")).toBeNull()
  })

  it("takes a regular expression per character", () => {
    expect(cleanOtpCode("af09", /[a-f0-9]/)).toBe("af09")
    expect(cleanOtpCode("ag", /[a-f0-9]/)).toBeNull()
  })
})

describe("acceptOtpText", () => {
  it("keeps a fitting change, cleans a paste and otherwise keeps the old code", () => {
    expect(acceptOtpText("12", "123")).toBe("123")
    expect(acceptOtpText("", "12-34")).toBe("1234")
    expect(acceptOtpText("12", "12a")).toBe("12")
    // ui-sdk keeps the old code when even the cleaned text is too long for a typed change.
    expect(acceptOtpText("", "1234567", { maxLength: 6 })).toBe("")
  })
})

describe("otpKey", () => {
  it("reads a typed full-width digit as ASCII", () => {
    expect(otpKey(otpFocus(""), "１").value).toBe("1")
  })

  it("commits only a change that fills every slot", () => {
    expect(otpCommits("12345", "123456")).toBe(true)
    expect(otpCommits("123456", "123456")).toBe(false)
    expect(otpCommits("1234", "12345")).toBe(false)
  })
})
