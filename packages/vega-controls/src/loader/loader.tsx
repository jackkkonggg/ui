import { css, html } from "react-strict-dom"

import { layers } from "../layers"
import { loader as recipe } from "../recipes"
import { colors, sizes } from "../values.css"
import type { LoaderProps } from "./loader.types"

export type * from "./loader.types"

/**
 * The Vega mark, its two slits filling in turn, for anything still on its way. Web: each fill sweeps by a CSS
 * animation, so the mark moves from the server's HTML before any script runs, and the mark is an inline box, so a
 * parent places it as it would a word or an icon.
 */
export function Loader({
  label,
  size = "md",
  tone = "foreground",
}: LoaderProps) {
  const { height, gap, wide, narrow } = recipe[size]
  const muted = tone === "muted"
  return (
    <html.div
      role="status"
      aria-label={label}
      style={[styles.root, styles.gap(gap)]}
    >
      <Slit height={height} width={wide} muted={muted} />
      <Slit height={height} width={narrow} trailing muted={muted} />
      {/* The label as text drawn nowhere, so the status reads as its words. */}
      <html.span style={styles.unseen}>{label}</html.span>
    </html.div>
  )
}

function Slit({
  height,
  width,
  trailing = false,
  muted,
}: {
  height: number
  width: number
  /** The narrow slit, a phase behind the wide one. */
  trailing?: boolean
  muted: boolean
}) {
  return (
    <html.div aria-hidden style={[styles.bar, styles.box(width, height)]}>
      <html.div style={[layers.fill, styles.track, muted && styles.muted]} />
      <html.div
        style={[
          styles.fill,
          trailing && styles.trailing,
          muted && styles.muted,
          styles.box(
            width + recipe.fillOverhang * 2,
            height * recipe.fillHeightFraction
          ),
        ]}
      />
    </html.div>
  )
}

/** The fill's rise through its slit in one cycle: `sweepPercents` of its own height at `sweepKeyTimes`. */
const sweep = css.keyframes({
  "0%": { transform: `translateY(115%) rotate(${sizes.loaderTilt})` },
  "55%": { transform: `translateY(-14%) rotate(${sizes.loaderTilt})` },
  "100%": { transform: `translateY(-120%) rotate(${sizes.loaderTilt})` },
})

const styles = css.create({
  unseen: {
    position: "absolute",
    width: "1px",
    height: "1px",
    margin: "-1px",
    padding: 0,
    overflow: "hidden",
    borderWidth: 0,
    whiteSpace: "nowrap",
  },
  root: { display: "inline-flex", flexDirection: "row", alignItems: "center" },
  gap: (gap: number) => ({ gap: `${gap}px` }),
  bar: {
    position: "relative",
    overflow: "hidden",
    transform: `skewX(${sizes.loaderSkew})`,
  },
  box: (width: number, height: number) => ({
    width: `${width}px`,
    height: `${height}px`,
  }),
  track: {
    backgroundColor: colors.foreground,
    opacity: sizes.loaderTrackOpacity,
  },
  fill: {
    position: "absolute",
    top: 0,
    left: `-${sizes.loaderFillOverhang}`,
    backgroundColor: colors.foreground,
    transform: `translateY(115%) rotate(${sizes.loaderTilt})`,
    animationName: sweep,
    animationDuration: sizes.loaderCycleDuration,
    animationTimingFunction: sizes.loaderSweepEasing,
    animationIterationCount: "infinite",
  },
  trailing: { animationDelay: sizes.loaderPhaseDelay },
  muted: { backgroundColor: colors.mutedForeground },
})
