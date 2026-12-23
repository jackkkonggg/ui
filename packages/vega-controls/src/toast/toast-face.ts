import { css } from "react-strict-dom"

import { motion } from "../motion.css"
import { sizes } from "../values.css"

/** A toast's place in the stack as it fades, every value from the tokens' `toast` recipe. */
export const toastFace = css.create({
  slot: {
    transitionProperty: "opacity",
    transitionTimingFunction: motion.easeOut,
  },
  gap: { paddingTop: sizes.toastGap },
  shown: {
    opacity: { default: 1, "@starting-style": 0 },
    transitionDuration: sizes.toastEnterDuration,
  },
  leaving: {
    opacity: 0,
    transitionTimingFunction: "linear",
    transitionDuration: sizes.toastExitDuration,
  },
})
