import { css, html } from "react-strict-dom"

import { progress as recipe } from "../recipes"
import { colors, sizes } from "../values.css"
import { Meter } from "./meter"

/**
 * How far something is, along the foot of the box it is placed in: a light fill on artwork (`card`), or a dark one on
 * a primary button's plate (`onPrimary`), and a light one on the page itself (`page`). `percent` is 0 to 100; absent draws nothing.
 */
export function ProgressBar({
  percent,
  tone = "card",
}: {
  percent?: number
  tone?: "card" | "onPrimary" | "page"
}) {
  if (percent === undefined) return null
  const look = LOOKS[tone]
  return (
    <html.div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      style={styles.bar}
    >
      <Meter
        fraction={percent / 100}
        trackColor={look.track}
        trackOpacity={look.trackOpacity}
        fillColor={look.fill}
        fillOpacity={look.fillOpacity}
      />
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
})
