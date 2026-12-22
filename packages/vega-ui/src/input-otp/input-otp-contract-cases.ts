/** Editing cases for InputOTP, measured on the web registry component with four slots. */
import type { OtpPattern } from "./input-otp-model"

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

export const otpKeyCases: readonly OtpKeyCase[] = [
  {
    name: "Typing fills slots in order and ignores characters outside the pattern",
    steps: ["1", "2", "a", "3"],
    slots: "123[_]",
    changes: ["1", "12", "123"],
    commits: [],
  },
  {
    name: "Filling the last slot commits and leaves it selected",
    steps: ["1", "2", "3", "4"],
    slots: "123[4]",
    changes: ["1", "12", "123", "1234"],
    commits: ["1234"],
  },
  {
    name: "Typing over a full code replaces the selected slot and commits again",
    steps: ["1", "2", "3", "4", "5"],
    slots: "123[5]",
    changes: ["1", "12", "123", "1234", "1235"],
    commits: ["1234", "1235"],
  },
  {
    name: "Focus on a full code selects the last slot",
    value: "1234",
    steps: [],
    slots: "123[4]",
    changes: [],
    commits: [],
  },
  {
    name: "Backspace deletes back to a caret",
    steps: ["1", "2", "3", "Backspace", "Backspace"],
    slots: "1[_]__",
    changes: ["1", "12", "123", "12", "1"],
    commits: [],
  },
  {
    name: "ArrowLeft selects the previous slot and Backspace clears it",
    value: "1",
    steps: ["ArrowLeft", "Backspace"],
    slots: "[_]___",
    changes: [""],
    commits: [],
  },
  {
    name: "Arrows select one slot at a time, and typing replaces it and moves on",
    value: "1234",
    steps: ["ArrowLeft", "ArrowLeft", "9"],
    slots: "19[3]4",
    changes: ["1934"],
    commits: ["1934"],
  },
  {
    name: "Home selects the first slot and End the last",
    value: "1934",
    steps: ["Home", "8", "End"],
    slots: "893[4]",
    changes: ["8934"],
    commits: ["8934"],
  },
  {
    name: "Backspace on the selected last slot clears it, and Delete past the end does nothing",
    value: "8934",
    steps: ["Backspace", "Delete"],
    slots: "893[_]",
    changes: ["893"],
    commits: [],
  },
  {
    name: "Delete clears the selected slot and ArrowRight stops after the last character",
    value: "12",
    steps: ["ArrowLeft", "Delete", "ArrowRight", "ArrowRight"],
    slots: "1[_]__",
    changes: ["1"],
    commits: [],
  },
  {
    name: "Right-to-left swaps Left and Right",
    value: "12",
    direction: "rtl",
    steps: ["Home", "ArrowLeft", "ArrowRight", "ArrowRight"],
    slots: "[1]2__",
    changes: [],
    commits: [],
  },
  {
    name: "A paste drops dashes and commits a full code",
    steps: [{ paste: "12-34" }],
    slots: "123[4]",
    changes: ["1234"],
    commits: ["1234"],
  },
  {
    name: "A paste that doesn't fit the pattern is ignored whole",
    steps: [{ paste: "12a4" }],
    slots: "[_]___",
    changes: [],
    commits: [],
  },
  {
    name: "A paste replaces the selected slot",
    value: "9",
    steps: ["Home", { paste: "56" }],
    slots: "56[_]_",
    changes: ["56"],
    commits: [],
  },
  {
    name: "A paste longer than the code keeps its start",
    steps: [{ paste: "123456" }],
    slots: "123[4]",
    changes: ["1234"],
    commits: ["1234"],
  },
  {
    name: "Alphanumeric codes take letters and ignore dashes",
    pattern: "alphanumeric",
    steps: ["a", "B", "-", "3"],
    slots: "aB3[_]",
    changes: ["a", "aB", "aB3"],
    commits: [],
  },
]
