/**
 * InputOTP's contract. Web (`apps/v4/registry/bases/ui-sdk/ui/input-otp.tsx`) uses these compound parts: one real text
 * input holds the code, and the slots only draw it. Hosts accept at least these props with these meanings and may add
 * platform props, but never rename or reinterpret them.
 */
import type { ReactNode } from "react"

import type { OtpPattern } from "./input-otp-model"

export type InputOTPProps = {
  value?: string
  defaultValue?: string
  /** Runs when typing, deleting or pasting changes the code. */
  onValueChange?: (value: string) => void
  /** Runs when a change fills every slot, with the whole code, like to verify it. */
  onValueCommit?: (value: string) => void
  /** How many characters the code has, one slot each. @defaultValue 6 */
  maxLength?: number
  /** Which characters it accepts. Anything else typed or pasted is ignored. @defaultValue "digits" */
  pattern?: OtpPattern
  disabled?: boolean
  "aria-label"?: string
  children?: ReactNode
}

export type InputOTPGroupProps = { children?: ReactNode }
export type InputOTPSlotProps = { index: number }
export type InputOTPSeparatorProps = Record<never, never>
