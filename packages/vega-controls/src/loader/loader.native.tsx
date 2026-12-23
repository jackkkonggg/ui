import TransitionView from "@jackkkonggg/vega-native/transition"
import { View } from "react-native"
import { css, html } from "react-strict-dom"

import { layers } from "../layers"
import { loader as recipe } from "../recipes"
import { colors, sizes } from "../values.css"
import type { LoaderProps } from "./loader.types"

export type * from "./loader.types"

/**
 * React Native: the same mark, its sweep a repeating Core Animation in the transition view, so a loader on screen costs
 * the app nothing per frame.
 */
export function Loader({
  label,
  size = "md",
  tone = "foreground",
}: LoaderProps) {
  const { height, gap, wide, narrow } = recipe[size]
  const muted = tone === "muted"
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      style={{
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        gap,
      }}
    >
      <Slit height={height} width={wide} muted={muted} />
      <Slit height={height} width={narrow} trailing muted={muted} />
    </View>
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
  trailing?: boolean
  muted: boolean
}) {
  const fillHeight = height * recipe.fillHeightFraction
  return (
    <html.div style={[styles.bar, styles.box(width, height)]}>
      <html.div style={[layers.fill, styles.track, muted && styles.muted]} />
      {/* The loop moves the fill; its lean is on a view inside. */}
      <TransitionView
        loopTranslateY={recipe.sweepPercents.map(
          (percent) => (percent / 100) * fillHeight
        )}
        loopKeyTimes={recipe.sweepKeyTimes}
        loopEasing={recipe.sweepEasing}
        loopDuration={recipe.cycleDuration * 1000}
        loopDelay={trailing ? recipe.phaseDelay * 1000 : 0}
        style={{
          position: "absolute",
          top: 0,
          left: -recipe.fillOverhang,
          width: width + recipe.fillOverhang * 2,
          height: fillHeight,
        }}
      >
        <html.div style={[layers.fill, styles.fill, muted && styles.muted]} />
      </TransitionView>
    </html.div>
  )
}

const styles = css.create({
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
    backgroundColor: colors.foreground,
    transform: `rotate(${sizes.loaderTilt})`,
  },
  muted: { backgroundColor: colors.mutedForeground },
})
