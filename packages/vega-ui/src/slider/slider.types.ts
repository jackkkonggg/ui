/**
 * Slider's contract. Web (`apps/v4/registry/bases/ui-sdk/ui/slider.tsx`) is a single component that draws one thumb
 * per value. Hosts accept at least these props with these meanings and may add platform props, but never rename or
 * reinterpret them.
 */

/** A number for one thumb, or one number per thumb, like `[20, 80]` for a range. */
export type SliderValue = number | number[]

export type SliderProps<Value extends SliderValue = SliderValue> = {
  /** Links the control to a `Label` whose `htmlFor` matches, which names it and activates it when pressed. */
  id?: string
  value?: Value
  defaultValue?: Value
  /** Runs on every step of a key or drag, with the whole value. */
  onValueChange?: (value: Value) => void
  /** Runs once an interaction that changed the value ends: the key comes up or the pointer lifts. For saving. */
  onValueCommit?: (value: Value) => void
  /** @defaultValue 0 */
  min?: number
  /** @defaultValue 100. When the steps from `min` don't land on it, the highest step below it is the end. */
  max?: number
  /** @defaultValue 1 */
  step?: number
  /** How far Page Up, Page Down and Shift with an arrow move. @defaultValue 10 steps */
  largeStep?: number
  /** How many steps apart neighbouring thumbs stay. Thumbs never pass each other. @defaultValue 0 */
  minStepsBetweenThumbs?: number
  orientation?: "horizontal" | "vertical"
  /** Thumbs can't take focus or move. */
  disabled?: boolean
  "aria-label"?: string
  /** One accessible name per thumb, for ranges. */
  thumbLabels?: readonly string[]
}
