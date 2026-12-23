import { css, html } from "react-strict-dom"

import { layers } from "../layers"
import { sizes } from "../values.css"

/**
 * A track and its fill, over the box they are placed in. `skew` leans both to the brand's angle, which only ratings
 * take. `fraction` is 0 to 1.
 */
export function Meter({
  fraction,
  trackColor,
  trackOpacity,
  fillColor,
  fillOpacity = 1,
  skew = false,
}: {
  fraction: number
  trackColor: string
  trackOpacity: number
  fillColor: string
  fillOpacity?: number
  skew?: boolean
}) {
  const clamped = Math.max(0, Math.min(1, fraction))
  return (
    <html.div
      aria-hidden
      style={[layers.fill, layers.inert, skew && styles.skew]}
    >
      <html.div style={[layers.fill, styles.tint(trackColor, trackOpacity)]} />
      <html.div
        style={[
          styles.fill,
          styles.tint(fillColor, fillOpacity),
          styles.width(clamped),
        ]}
      />
    </html.div>
  )
}

const styles = css.create({
  skew: { transform: `skewX(${sizes.loaderSkew})` },
  fill: { position: "absolute", top: 0, left: 0, bottom: 0 },
  tint: (color: string, opacity: number) => ({
    backgroundColor: color,
    opacity,
  }),
  width: (fraction: number) => ({ width: `${fraction * 100}%` }),
})
