/**
 * Slider value maths and keys, restated from web ui-sdk (`foundation/number/steps`, `foundation/number/keys` and
 * `components/slider/slider-values`), which doesn't export them.
 *
 * - Every arrow moves the focused thumb a step, whatever the orientation. Right-to-left swaps Left and Right on a
 *   horizontal slider only.
 * - Page Up and Page Down, and Shift with an arrow, move by `largeStep` (10 steps by default).
 * - Home and End move the thumb as far as its neighbours allow.
 * - Values snap to the step grid from `min`; when the grid doesn't land on `max`, the last step below it is the end.
 * - Thumbs stay `minStepsBetweenThumbs` steps apart and never pass each other.
 */

export type SliderRange = Readonly<{
  min: number
  max: number
  step: number
  largeStep?: number
  minStepsBetweenThumbs: number
}>

export type SliderKeyOptions = Readonly<{
  shift?: boolean
  direction?: "ltr" | "rtl"
  orientation?: "horizontal" | "vertical"
}>

type Move =
  | { bound: "min" | "max" }
  | { direction: 1 | -1; size: "step" | "large" }

/** The keys a slider thumb claims. Shift with an arrow also moves, by a large step. */
export const sliderKeys = [
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "PageUp",
  "PageDown",
  "Home",
  "End",
] as const

export function sliderRange({
  min = 0,
  max = 100,
  step = 1,
  largeStep,
  minStepsBetweenThumbs = 0,
}: {
  min?: number
  max?: number
  step?: number
  largeStep?: number
  minStepsBetweenThumbs?: number
}): SliderRange {
  return {
    min,
    max: Math.max(min, max),
    step,
    largeStep,
    minStepsBetweenThumbs,
  }
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max)

function decimalsOf(value: number): number {
  if (!Number.isFinite(value) || Number.isInteger(value)) return 0
  const [mantissa, exponent] = String(value).toLowerCase().split("e")
  const decimals = (mantissa.split(".")[1] ?? "").length
  return Math.max(0, decimals - Number(exponent ?? 0))
}

const roundTo = (value: number, decimals: number) =>
  Number(value.toFixed(Math.min(decimals, 100)))
const stepCount = (distance: number, step: number) =>
  Number((distance / step).toPrecision(15))
const precisionOf = (range: SliderRange) =>
  Math.max(decimalsOf(range.step), decimalsOf(range.min))

/** The highest value on the step grid, which is `max` only when the steps land on it. */
export function maxOnGrid(range: SliderRange): number {
  if (!(range.step > 0)) return range.max
  const steps = Math.floor(stepCount(range.max - range.min, range.step))
  return roundTo(range.min + steps * range.step, precisionOf(range))
}

/** The nearest value on the step grid, inside the range. */
export function snapToStep(value: number, range: SliderRange): number {
  if (!(range.step > 0)) return clamp(value, range.min, range.max)
  const onGrid = roundTo(
    range.min +
      Math.round(stepCount(value - range.min, range.step)) * range.step,
    precisionOf(range)
  )
  return roundTo(clamp(onGrid, range.min, maxOnGrid(range)), precisionOf(range))
}

function stepValue(value: number, steps: 1 | -1, range: SliderRange): number {
  if (!(range.step > 0)) return clamp(value + steps, range.min, range.max)
  const position = stepCount(value - range.min, range.step)
  const from = Number.isInteger(position)
    ? position
    : steps > 0
      ? Math.floor(position)
      : Math.ceil(position)
  const next = range.min + (from + steps) * range.step
  return roundTo(clamp(next, range.min, maxOnGrid(range)), precisionOf(range))
}

function moveFor(key: string, options: SliderKeyOptions): Move | undefined {
  if (key === "Home") return { bound: "min" }
  if (key === "End") return { bound: "max" }
  if (key === "PageUp" || key === "PageDown")
    return { direction: key === "PageUp" ? 1 : -1, size: "large" }
  const flip: 1 | -1 =
    options.direction === "rtl" && options.orientation !== "vertical" ? -1 : 1
  const direction: 1 | -1 | 0 =
    key === "ArrowUp"
      ? 1
      : key === "ArrowDown"
        ? -1
        : key === "ArrowRight"
          ? flip
          : key === "ArrowLeft"
            ? (-flip as 1 | -1)
            : 0
  if (!direction) return undefined
  return { direction, size: options.shift ? "large" : "step" }
}

/** How far thumb `index` may move, given its neighbours and the minimum gap. */
export function thumbBounds(
  values: readonly number[],
  index: number,
  range: SliderRange
): { lower: number; upper: number } {
  const gap = range.minStepsBetweenThumbs * range.step
  const before = index > 0 ? values[index - 1] : undefined
  const after = values[index + 1]
  const end = maxOnGrid(range)
  const lower = clamp(
    before === undefined ? range.min : before + gap,
    range.min,
    end
  )
  const upper = clamp(after === undefined ? end : after - gap, lower, end)
  return { lower, upper }
}

/** Clamps values into the range and sorts them, as a slider does with the values it's given. */
export function normalizeSliderValues(
  values: readonly number[],
  range: SliderRange
): number[] {
  return values
    .map((value) => clamp(value, range.min, range.max))
    .sort((a, b) => a - b)
}

/** Moves thumb `index` toward `target`: snapped, kept between its neighbours. Returns `values` itself when it can't move. */
export function moveThumb(
  values: readonly number[],
  index: number,
  target: number,
  range: SliderRange
): readonly number[] {
  const { lower, upper } = thumbBounds(values, index, range)
  const next = clamp(snapToStep(target, range), lower, upper)
  if (next === values[index]) return values
  const result = values.slice()
  result[index] = next
  return result
}

/**
 * The values after `key` on thumb `index`, or `undefined` when the slider doesn't claim the key. A claimed key that
 * can't move the thumb, like an arrow at the end, returns `values` itself, so callers compare by identity.
 */
export function sliderKey(
  values: readonly number[],
  index: number,
  key: string,
  range: SliderRange,
  options: SliderKeyOptions = {}
): readonly number[] | undefined {
  const move = moveFor(key, options)
  if (!move) return undefined
  const current = values[index] ?? range.min
  const bounds = thumbBounds(values, index, range)
  const target =
    "bound" in move
      ? move.bound === "min"
        ? bounds.lower
        : bounds.upper
      : move.size === "large"
        ? snapToStep(
            clamp(
              current + move.direction * (range.largeStep ?? range.step * 10),
              range.min,
              range.max
            ),
            range
          )
        : stepValue(current, move.direction, range)
  return moveThumb(values, index, target, range)
}
