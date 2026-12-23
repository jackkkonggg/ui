import type { ReactNode } from "react"
import { css, html } from "react-strict-dom"

import { layers } from "../layers"
import { sizes } from "../values.css"

export type FadeProps = {
  /** Hidden content takes no pointer input. */
  visible: boolean
  /** Fills its parent rather than sizing to its content. */
  fill?: boolean
  /** Milliseconds the fade takes; the `snap` token by default. */
  durationMs?: number
  /** Where the box sits in its parent: the top or bottom edge, full width. */
  edge?: "top" | "bottom"
  children?: ReactNode
}

/**
 * Content that fades by `visible`: opacity, linear, with `visibility` following once the opacity has finished, so
 * hidden content takes neither the pointer nor the keyboard. Shown, only the content takes the pointer: a box that
 * fills a picture leaves the picture its clicks.
 */
export function Fade({
  visible,
  fill = false,
  durationMs,
  edge,
  children,
}: FadeProps) {
  return (
    <html.div
      aria-hidden={visible ? undefined : true}
      style={[
        styles.base,
        layers.passThrough,
        fill && styles.fill,
        edge === "top" && styles.top,
        edge === "bottom" && styles.bottom,
        visible ? styles.shown : styles.hidden,
        durationMs !== undefined && styles.duration(`${durationMs}ms`),
      ]}
    >
      {children}
    </html.div>
  )
}

const styles = css.create({
  base: {
    transitionProperty: "opacity, visibility",
    transitionDuration: sizes.fadeDuration,
    transitionTimingFunction: "linear",
  },
  fill: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  top: { position: "absolute", top: 0, left: 0, right: 0 },
  bottom: { position: "absolute", bottom: 0, left: 0, right: 0 },
  shown: { opacity: 1, visibility: "visible", transitionDelay: "0s" },
  hidden: {
    opacity: 0,
    visibility: "hidden",
    pointerEvents: "none",
    transitionDelay: `0s, ${sizes.fadeDuration}`,
  },
  duration: (duration: string) => ({ transitionDuration: duration }),
})
