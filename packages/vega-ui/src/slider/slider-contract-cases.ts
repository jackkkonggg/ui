/** Keyboard cases for Slider, measured on the web registry component. */
import type { SliderValue } from "./slider.types"

export type SliderKeyCase = Readonly<{
  name: string
  props: Readonly<{
    defaultValue: SliderValue
    min?: number
    max?: number
    step?: number
    largeStep?: number
    minStepsBetweenThumbs?: number
    orientation?: "horizontal" | "vertical"
    disabled?: boolean
  }>
  direction?: "ltr" | "rtl"
  /** The thumb that has focus. */
  thumb?: number
  /** Each key goes down and comes up on the focused thumb. */
  keys: readonly Readonly<{ key: string; shift?: boolean }>[]
  /** Every `onValueChange` call, in order. */
  changes: readonly SliderValue[]
  /** Every `onValueCommit` call, in order: one per key that changed the value. */
  commits: readonly SliderValue[]
}>

const k = (...keys: string[]) => keys.map((key) => ({ key }))

export const sliderKeyCases: readonly SliderKeyCase[] = [
  {
    name: "Every arrow steps, Page keys and Shift move ten steps, Home and End jump",
    props: { defaultValue: 50 },
    keys: [
      ...k(
        "ArrowRight",
        "ArrowUp",
        "ArrowLeft",
        "ArrowDown",
        "PageUp",
        "PageDown"
      ),
      { key: "ArrowRight", shift: true },
      ...k("Home", "End"),
    ],
    changes: [51, 52, 51, 50, 60, 50, 60, 0, 100],
    commits: [51, 52, 51, 50, 60, 50, 60, 0, 100],
  },
  {
    name: "An arrow at the end changes nothing",
    props: { defaultValue: 100 },
    keys: k("ArrowRight", "ArrowUp"),
    changes: [],
    commits: [],
  },
  {
    name: "Right-to-left swaps Left and Right on a horizontal slider",
    props: { defaultValue: 50 },
    direction: "rtl",
    keys: k("ArrowRight", "ArrowLeft", "ArrowUp"),
    changes: [49, 50, 51],
    commits: [49, 50, 51],
  },
  {
    name: "A vertical slider ignores right-to-left",
    props: { defaultValue: 50, orientation: "vertical" },
    direction: "rtl",
    keys: k("ArrowUp", "ArrowRight", "ArrowDown"),
    changes: [51, 52, 51],
    commits: [51, 52, 51],
  },
  {
    name: "Steps snap to the grid from min, and End stops at the last step below max",
    props: { defaultValue: 3, step: 5, max: 22 },
    keys: k("ArrowRight", "End", "ArrowLeft", "PageUp"),
    changes: [5, 20, 15, 20],
    commits: [5, 20, 15, 20],
  },
  {
    name: "A large step stops at the ends",
    props: { defaultValue: 95, largeStep: 20 },
    keys: k("PageUp", "PageDown"),
    changes: [100, 80],
    commits: [100, 80],
  },
  {
    name: "Decimal steps don't drift",
    props: { defaultValue: 0, step: 0.1, max: 1 },
    keys: k("ArrowRight", "ArrowRight", "ArrowRight"),
    changes: [0.1, 0.2, 0.3],
    commits: [0.1, 0.2, 0.3],
  },
  {
    name: "The first thumb of a range stops short of the second by the minimum gap",
    props: { defaultValue: [20, 30], minStepsBetweenThumbs: 5 },
    thumb: 0,
    keys: k("ArrowRight", "End", "Home"),
    changes: [
      [21, 30],
      [25, 30],
      [0, 30],
    ],
    commits: [
      [21, 30],
      [25, 30],
      [0, 30],
    ],
  },
  {
    name: "The second thumb of a range stops short of the first by the minimum gap",
    props: { defaultValue: [20, 30], minStepsBetweenThumbs: 5 },
    thumb: 1,
    keys: k("ArrowLeft", "Home", "End"),
    changes: [
      [20, 29],
      [20, 25],
      [20, 100],
    ],
    commits: [
      [20, 29],
      [20, 25],
      [20, 100],
    ],
  },
  {
    name: "Stacked thumbs never pass each other",
    props: { defaultValue: [40, 40] },
    thumb: 0,
    keys: k("ArrowRight", "ArrowLeft"),
    changes: [[39, 40]],
    commits: [[39, 40]],
  },
  {
    name: "A disabled slider takes no keys",
    props: { defaultValue: 50, disabled: true },
    keys: k("ArrowRight"),
    changes: [],
    commits: [],
  },
]
