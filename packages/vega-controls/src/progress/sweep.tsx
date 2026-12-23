import { css, html } from "react-strict-dom"

import { sizes } from "../values.css"

/** Web: the piece of a progress line that crosses it while the length is unknown. */
export function Sweep({ color }: { color: string }) {
  return <html.div style={[styles.piece, styles.color(color)]} />
}

const cross = css.keyframes({
  "0%": { transform: "translateX(-100%)" },
  "100%": { transform: `translateX(${sizes.progressSweepEnd})` },
})

const styles = css.create({
  piece: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    width: sizes.progressSweepWidth,
    animationName: cross,
    animationDuration: sizes.progressSweepDuration,
    animationTimingFunction: sizes.progressSweepEasing,
    animationIterationCount: "infinite",
  },
  color: (backgroundColor: string) => ({ backgroundColor }),
})
