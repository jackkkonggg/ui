import { movedCase, type RovingKeyCase } from "../roving/roving-cases"
import type { RovingItem } from "../roving/roving-model"

/** Keyboard cases every RadioGroup host must meet, measured on the web host. See `RovingKeyCase`. */

const three: readonly RovingItem[] = [
  { value: "default" },
  { value: "comfortable" },
  { value: "compact" },
]

export const radioGroupKeyCases: readonly RovingKeyCase[] = [
  movedCase("ArrowRight selects the next radio", {
    items: three,
    start: "default",
    keys: ["ArrowRight"],
    to: "comfortable",
  }),
  movedCase("ArrowDown selects the next radio", {
    items: three,
    start: "default",
    keys: ["ArrowDown"],
    to: "comfortable",
  }),
  movedCase("ArrowUp selects the previous radio", {
    items: three,
    start: "comfortable",
    keys: ["ArrowUp"],
    to: "default",
  }),
  movedCase("ArrowLeft wraps from the first radio to the last", {
    items: three,
    start: "default",
    keys: ["ArrowLeft"],
    to: "compact",
  }),
  movedCase("Home does nothing", {
    items: three,
    start: "compact",
    keys: ["Home"],
    to: "compact",
  }),
  movedCase("End does nothing", {
    items: three,
    start: "default",
    keys: ["End"],
    to: "default",
  }),
  movedCase("arrows skip a disabled radio", {
    items: [
      { value: "default" },
      { value: "comfortable", disabled: true },
      { value: "compact" },
    ],
    start: "default",
    keys: ["ArrowRight"],
    to: "compact",
  }),
  movedCase("right-to-left: ArrowLeft selects the next radio", {
    items: three,
    start: "default",
    keys: ["ArrowLeft"],
    direction: "rtl",
    to: "comfortable",
  }),
  movedCase("right-to-left: ArrowRight selects the previous radio", {
    items: three,
    start: "comfortable",
    keys: ["ArrowRight"],
    direction: "rtl",
    to: "default",
  }),
]
