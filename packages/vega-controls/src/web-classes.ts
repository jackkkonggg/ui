import { sourceOf } from "@ui-sdk/core"
import { merge } from "react-strict-dom/runtime"

/**
 * The classes and inline values of a face, for an element another library renders, resolved as `html.*` resolves its
 * `style`. SAFETY: `merge` types the compiled form of a style, which every `css.create` entry is by then.
 */
export const resolveStyles = merge as unknown as (
  styles: readonly unknown[]
) => {
  className?: string
  style?: Record<string, string>
}

/** The same for a panel that opens and closes: a change a key press made, or one with motion turned down, shows at once. */
export function classesOf(styles: readonly unknown[]) {
  const { className = "" } = resolveStyles(styles)
  return `${className} motion-reduce:transition-none!${sourceOf() === "keyboard" ? " vega-instant" : ""}`
}
