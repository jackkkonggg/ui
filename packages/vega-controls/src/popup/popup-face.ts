import { css } from "react-strict-dom"

import { motion } from "../motion.css"
import { colors, popupPoses, sizes, tints } from "../values.css"

/** Where a popup hangs against what opened it: below or above, or beside it for a submenu. */
export type PopupSide = "bottom" | "top" | "end" | "start"

/**
 * The panel of a menu, a select's list or a popover, as it looks and moves, every value from the tokens' `popup` recipe.
 * A host adds only where it sits and the point it grows from.
 */
export const popupFace = css.create({
  surface: {
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    backgroundColor: colors.popover,
    color: colors.popoverForeground,
  },
  /** A menu: a border inside its box, high above the page. */
  edged: {
    borderWidth: sizes.popupBorderWidth,
    borderStyle: "solid",
    borderColor: tints.popupBorder,
    boxShadow: `0 16px 48px ${tints.popupShadow}`,
  },
  /** A list or a set of details: a ring outside its box, close to the page. */
  ringed: {
    boxShadow: `0 0 0 ${sizes.popupBorderWidth} ${colors.border}, 0 4px 6px -1px ${tints.popupSoftShadow}, 0 2px 4px -2px ${tints.popupSoftShadow}`,
  },
  motion: {
    transitionProperty: "opacity, transform",
    transitionTimingFunction: `linear, ${motion.easeOut}`,
  },
  /** A change a key press made shows at once. */
  instant: { transitionDuration: "0s" },
})

/**
 * React Native: the popup's pose. Shown, or `popup.travel` nearer its anchor and a little smaller, which it enters from
 * on the longer duration and leaves to on the shorter. A browser reads the same poses from `popup-marks.ts`.
 */
export function popupPose(shown: boolean, side: PopupSide) {
  return [
    popupFace.motion,
    ...(shown ? [poses.shown] : [poses.hidden, poses[side]]),
  ]
}

const poses = css.create({
  shown: {
    opacity: 1,
    transform: popupPoses.rest,
    transitionDuration: sizes.popupEnterDuration,
  },
  hidden: { opacity: 0, transitionDuration: sizes.popupExitDuration },
  bottom: { transform: popupPoses.bottom },
  top: { transform: popupPoses.top },
  end: { transform: popupPoses.end },
  start: { transform: popupPoses.start },
})
