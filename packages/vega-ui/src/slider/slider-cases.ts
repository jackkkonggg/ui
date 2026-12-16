import { sliderKey, sliderRange, type SliderKeyOptions } from "./slider-model"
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

/** Replays a case through the model. */
export function replaySliderCase(c: SliderKeyCase): {
  changes: SliderValue[]
  commits: SliderValue[]
} {
  const range = sliderRange(c.props)
  const single = typeof c.props.defaultValue === "number"
  let values: readonly number[] = single
    ? [c.props.defaultValue as number]
    : (c.props.defaultValue as number[])
  const shape = (v: readonly number[]): SliderValue => (single ? v[0] : [...v])
  const changes: SliderValue[] = []
  const commits: SliderValue[] = []
  if (c.props.disabled) return { changes, commits }
  for (const { key, shift } of c.keys) {
    const options: SliderKeyOptions = {
      shift,
      direction: c.direction,
      orientation: c.props.orientation,
    }
    const next = sliderKey(values, c.thumb ?? 0, key, range, options)
    if (!next || next === values) continue
    values = next
    changes.push(shape(values))
    commits.push(shape(values))
  }
  return { changes, commits }
}
