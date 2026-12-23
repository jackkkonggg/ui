import { css, html } from "react-strict-dom"

import { ringLine } from "./focus-ring-line"

export type FocusRingTone = "normal" | "danger" | "warning"

/**
 * The one ring the keyboard draws, outside the box it is placed in, which must be positioned and must not clip. A
 * control in a danger or warning tone rings in that tone. Leave `visible` out on the web and `focus-ring.css` shows it
 * while a control around it is `:focus-visible`; other hosts have no such state and say when.
 */
export function FocusRing({
  visible,
  tone = "normal",
  radius = 0,
  wide = false,
  shape,
}: {
  visible?: boolean
  tone?: FocusRingTone
  /** The control's own corner. */
  radius?: number
  /** Stands clear of the words at the sides, for a control that has no sides of its own. */
  wide?: boolean
  /** Takes the corner the theme gives this kind of box instead. */
  shape?: "artwork" | "panel" | "control" | "detail"
}) {
  if (visible === false) return null
  return (
    <html.div
      aria-hidden
      data-focus-ring={visible === undefined ? "auto" : ""}
      data-focus-shape={shape}
      data-focus-wide={wide ? "" : undefined}
      style={[
        styles.layer,
        ringLine.box,
        ringLine[tone],
        wide && ringLine.wide,
        radius > 0 && ringLine.radius(radius),
      ]}
    />
  )
}

const styles = css.create({
  layer: { position: "absolute", pointerEvents: "none" },
})
