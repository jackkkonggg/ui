import { css } from "react-strict-dom"

import { motion, scales } from "./motion.css"

/**
 * How every rectangular control answers the pointer, the package's own buttons and these alike: it grows under a mouse
 * and draws in on a press. A `wide` one (a release's row) moves by half as much, which over its width is as far.
 * Put it last in the control's styles, since its transition covers the control's colours too.
 */
export function pressable(
  hovered: boolean,
  size: "control" | "wide" | "still" = "control"
) {
  // Keep the transitioning native host mounted through release. Switching hosts on a
  // quick tap can cancel Pressability's delayed press-out and leave the link dimmed.
  if (size === "still") return [styles.moves]
  if (size === "wide")
    return [styles.moves, hovered ? styles.wideHovered : styles.wide]
  return [styles.moves, hovered ? styles.controlHovered : styles.control]
}

const styles = css.create({
  moves: {
    transitionProperty:
      "color, background-color, border-color, opacity, transform",
    transitionDuration: {
      default: motion.uiDuration,
      ":active": motion.pressDuration,
    },
    transitionTimingFunction: motion.easeOut,
  },
  control: {
    transform: {
      default: "scale(1)",
      ":active": `scale(${scales.actionPress})`,
    },
  },
  controlHovered: {
    transform: {
      default: `scale(${scales.actionHover})`,
      ":active": `scale(${scales.actionPress})`,
    },
  },
  wide: {
    transform: { default: "scale(1)", ":active": `scale(${scales.widePress})` },
  },
  wideHovered: {
    transform: {
      default: `scale(${scales.wideHover})`,
      ":active": `scale(${scales.widePress})`,
    },
  },
})
