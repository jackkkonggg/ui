import { css } from "react-strict-dom"

import { focusRing as recipe } from "./recipes"
import { sizes, tints } from "./values.css"

const OUT = `-${sizes.focusRingWidth}`
const WIDE = `${-recipe.width - recipe.sideRoom}px`

/** React Native: the ring as the border of a box around the control. Its outer corner is the control's, a ring wider. */
export const ringLine = css.create({
  box: {
    top: OUT,
    right: OUT,
    bottom: OUT,
    left: OUT,
    borderWidth: sizes.focusRingWidth,
    borderStyle: "solid",
  },
  wide: { left: WIDE, right: WIDE },
  normal: { borderColor: tints.focusRing },
  danger: { borderColor: tints.focusRingDanger },
  warning: { borderColor: tints.focusRingWarning },
  radius: (radius: number) => ({ borderRadius: radius + recipe.width }),
})
