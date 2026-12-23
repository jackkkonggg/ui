import { css, html } from "react-strict-dom"

import { FocusRing } from "../focus-ring"
import { motion } from "../motion.css"
import { toggle as recipe } from "../recipes"
import { useStill } from "../still"
import { colors, sizes, tints } from "../values.css"

/** The switch as it looks and moves: its thumb crosses on the spring, its colours change on `snap`. */
export function SwitchFace({
  checked,
  disabled = false,
  focused,
}: {
  checked: boolean
  disabled?: boolean
  /** Left out in a browser, which shows the ring itself. */
  focused?: boolean
}) {
  const still = useStill()
  return (
    <html.div
      data-moves=""
      style={[
        styles.track,
        checked ? styles.on : styles.off,
        disabled && styles.disabled,
        still && styles.still,
      ]}
    >
      <html.div
        data-moves=""
        style={[
          styles.thumb,
          checked ? styles.thumbOn : styles.thumbOff,
          still && styles.still,
        ]}
      />
      <FocusRing visible={focused} radius={recipe.radius} />
    </html.div>
  )
}

/** A switch whose value is not known yet: its bone, at its size. */
export function SwitchSkeleton() {
  return (
    <html.div
      aria-hidden
      data-slot="skeleton"
      data-reveal-pane="fallback"
      style={[styles.track, styles.bone]}
    />
  )
}

const styles = css.create({
  track: {
    position: "relative",
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    flexShrink: 0,
    width: sizes.toggleWidth,
    height: sizes.toggleHeight,
    borderWidth: sizes.toggleBorderWidth,
    borderStyle: "solid",
    borderColor: "transparent",
    borderRadius: sizes.toggleRadius,
    transitionProperty: "background-color",
    transitionDuration: motion.snapDuration,
    transitionTimingFunction: motion.easeOut,
  },
  on: { backgroundColor: colors.primary },
  off: { backgroundColor: tints.switchOff },
  disabled: { opacity: sizes.toggleDisabledOpacity },
  bone: {
    backgroundColor: colors.foreground,
    opacity: sizes.skeletonOpacity,
  },
  thumb: {
    width: sizes.toggleThumb,
    height: sizes.toggleThumb,
    marginInlineStart: sizes.toggleInset,
    borderRadius: sizes.toggleRadius,
    transitionProperty: "transform, background-color",
    transitionDuration: `${motion.releaseDuration}, ${motion.snapDuration}`,
    transitionTimingFunction: `${motion.settle}, ${motion.easeOut}`,
  },
  thumbOn: {
    backgroundColor: colors.primaryForeground,
    transform: `translateX(${sizes.toggleTravel})`,
  },
  thumbOff: {
    backgroundColor: colors.foreground,
    transform: "translateX(0px)",
  },
  still: { transitionDuration: "0s" },
})
