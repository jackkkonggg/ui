import { css, html } from "react-strict-dom"

import { colors, sizes } from "../values.css"

/** The Vega mark on a player's wait, its two slits drawing in and dimming in turn. The caller words the wait. */
export function ShutterPulse() {
  return (
    <html.div aria-hidden style={styles.mark}>
      <html.div style={[styles.slit, styles.wide]} />
      <html.div style={[styles.slit, styles.narrow]} />
    </html.div>
  )
}

const drawIn = css.keyframes({
  "0%": { transform: `skewX(${sizes.loaderSkew}) scaleY(1)`, opacity: 1 },
  "50%": {
    transform: `skewX(${sizes.loaderSkew}) scaleY(${sizes.loaderPulseMinimumScale})`,
    opacity: sizes.loaderPulseMinimumOpacity,
  },
  "100%": { transform: `skewX(${sizes.loaderSkew}) scaleY(1)`, opacity: 1 },
})

const styles = css.create({
  mark: {
    display: "inline-flex",
    flexDirection: "row",
    gap: sizes.loaderPulseGap,
  },
  slit: {
    height: sizes.loaderPulseHeight,
    backgroundColor: colors.foreground,
    transform: `skewX(${sizes.loaderSkew})`,
    animationName: drawIn,
    animationDuration: sizes.loaderCycleDuration,
    animationTimingFunction: sizes.loaderSweepEasing,
    animationIterationCount: "infinite",
  },
  wide: { width: sizes.loaderPulseWide },
  narrow: {
    width: sizes.loaderPulseNarrow,
    animationDelay: sizes.loaderPhaseDelay,
  },
})
