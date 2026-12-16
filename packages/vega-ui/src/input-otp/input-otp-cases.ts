import {
  otpCommits,
  otpFocus,
  otpKey,
  otpPaste,
  otpSlotsText,
  type OtpOptions,
  type OtpPattern,
} from "./input-otp-model"

export type OtpStep = string | Readonly<{ paste: string }>

export type OtpKeyCase = Readonly<{
  name: string
  /** The code before focus. */
  value?: string
  pattern?: OtpPattern
  direction?: "ltr" | "rtl"
  /** Keys and pastes on the focused field. Codes in cases are four slots long. */
  steps: readonly OtpStep[]
  /** The slots at the end, as `otpSlotsText` draws them. */
  slots: string
  /** Every `onValueChange` call, in order. */
  changes: readonly string[]
  /** Every `onValueCommit` call, in order. */
  commits: readonly string[]
}>

export const otpCaseLength = 4

/** Replays a case through the model, from focus. */
export function replayOtpCase(c: OtpKeyCase): {
  slots: string
  changes: string[]
  commits: string[]
} {
  const options: OtpOptions = {
    pattern: c.pattern,
    maxLength: otpCaseLength,
    direction: c.direction,
  }
  let state = otpFocus(c.value ?? "", options)
  const changes: string[] = []
  const commits: string[] = []
  for (const step of c.steps) {
    const previous = state.value
    state =
      typeof step === "string"
        ? otpKey(state, step, options)
        : otpPaste(state, step.paste, options)
    if (state.value === previous) continue
    changes.push(state.value)
    if (otpCommits(previous, state.value, otpCaseLength))
      commits.push(state.value)
  }
  return {
    slots: otpSlotsText(state.value, otpCaseLength, state.selection),
    changes,
    commits,
  }
}
