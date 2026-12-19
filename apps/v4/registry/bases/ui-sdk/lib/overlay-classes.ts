import { sourceOf } from "@ui-sdk/core"

// Read the input source when the primitive renders, including on close.
export function overlayClasses<State>(
  state: State,
  className?: string | ((state: State) => string | undefined)
) {
  return [
    sourceOf() === "keyboard" && "vega-instant",
    typeof className === "function" ? className(state) : className,
  ]
}
