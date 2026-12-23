import { createContext } from "react"

import { expandableText as recipe } from "../recipes"
import { colors } from "../values.css"

/** `lg`: a page's own text, cut to five lines. `md`: one of many in a list, cut to four. */
export type ExpandableTextProps = {
  size?: "lg" | "md"
  paragraphs: readonly string[]
  testId?: string
}

/**
 * React Native: moves what follows the text on the text's own timing, called as a toggle is about to change its height.
 * Without it the text's box animates its height, which carries what follows along with it.
 */
export const FollowsText = createContext<(() => void) | undefined>(undefined)

/** The page's background rising over the last lines, so the text has to stand on it. Many stops keep it free of bands. */
export const FADE_IMAGE = (() => {
  const [shoulder, exponent, stops] = recipe.fadeCurve
  const steps = Array.from({ length: stops + 1 }, (_, index) => {
    const at = index / stops
    const alpha = (1 - at ** shoulder) ** exponent
    return `${colors.background.replace(/^rgb\((.*)\)$/, `rgba($1, ${+alpha.toFixed(4)})`)} ${+(at * 100).toFixed(2)}%`
  })
  return `linear-gradient(to top, ${steps.join(", ")})`
})()
