"use client"

import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/styles/ui-sdk-vega/ui/input-otp"

export function InputOTPFourDigits() {
  return (
    <InputOTP aria-label="Verification code" maxLength={4} pattern="digits">
      <InputOTPGroup>
        <InputOTPSlot index={0} />
        <InputOTPSlot index={1} />
        <InputOTPSlot index={2} />
        <InputOTPSlot index={3} />
      </InputOTPGroup>
    </InputOTP>
  )
}
