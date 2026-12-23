import { css, html } from "react-strict-dom"

import { progress as recipe } from "../recipes"
import { colors, sizes } from "../values.css"
import { Meter } from "./meter"
import { Sweep } from "./sweep"

/**
 * How far something is, along the foot of the box it is placed in: a light fill on artwork (`card`), or a dark one on
 * a primary button's plate (`onPrimary`), and a light one on the page itself (`page`). `percent` is 0 to 100; absent
 * draws nothing, unless the work is `indeterminate`: under way, for nobody knows how long.
 */
export function ProgressBar({
  percent,
  indeterminate = false,
  tone = "card",
  color,
  label,
}: {
  percent?: number
  indeterminate?: boolean
  tone?: "card" | "onPrimary" | "page"
  /** A fill that says what state the work is in. */
  color?: string
  /** Its accessible name. */
  label?: string
}) {
  if (percent === undefined && !indeterminate) return null
  const look = LOOKS[tone]
  return (
    <html.div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={
        indeterminate || percent === undefined ? undefined : Math.round(percent)
      }
      aria-label={label}
      style={[styles.bar, indeterminate && styles.clip]}
    >
      <Meter
        fraction={indeterminate ? 0 : (percent ?? 0) / 100}
        trackColor={look.track}
        trackOpacity={look.trackOpacity}
        fillColor={color ?? look.fill}
        fillOpacity={look.fillOpacity}
      />
      {indeterminate && <Sweep color={color ?? look.fill} />}
    </html.div>
  )
}

const LOOKS = {
  card: {
    track: "#000000",
    trackOpacity: recipe.trackOpacity,
    fill: "#ffffff",
    fillOpacity: recipe.fillOpacity,
  },
  onPrimary: {
    track: "#000000",
    trackOpacity: recipe.plateTrackOpacity,
    fill: "#000000",
    fillOpacity: recipe.fillOpacity,
  },
  page: {
    track: "#ffffff",
    trackOpacity: recipe.pageTrackOpacity,
    fill: colors.foreground,
    fillOpacity: 1,
  },
}

const styles = css.create({
  bar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: sizes.progressHeight,
    pointerEvents: "none",
    zIndex: 20,
  },
  /** The crossing piece starts and ends outside the line. */
  clip: { overflow: "hidden" },
})
