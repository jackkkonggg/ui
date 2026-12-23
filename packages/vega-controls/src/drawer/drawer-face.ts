import { css } from "react-strict-dom"

import { motion } from "../motion.css"
import { drawer as recipe } from "../recipes"
import { colors, sizes, tints } from "../values.css"

/** The dimming, full beside the panel and clear at the far side. Many stops keep its curve free of bands. */
function scrimImage() {
  const [shoulder, exponent, stops] = recipe.scrimFade
  const steps = Array.from({ length: stops + 1 }, (_, index) => {
    const at = index / stops
    const alpha = recipe.scrimOpacity * (1 - at ** shoulder) ** exponent
    return `rgba(0, 0, 0, ${+alpha.toFixed(4)}) ${+(at * 100).toFixed(2)}%`
  })
  return `linear-gradient(to left, ${steps.join(", ")})`
}

/**
 * The drawer as it looks, every value from the tokens' `drawer` recipe, and how it moves where the browser runs it.
 * React Native runs the same slide in the transition view (`drawer.native.tsx`).
 */
export const drawerFace = css.create({
  scrim: {
    transitionProperty: "opacity",
    transitionTimingFunction: "linear",
    transitionDuration: sizes.drawerScrimDuration,
  },
  image: (image: string) => ({ backgroundImage: image }),
  scrimShown: { opacity: 1 },
  scrimHidden: { opacity: 0 },
  panel: {
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    height: "100%",
    borderWidth: 0,
    borderStyle: "solid",
    color: colors.foreground,
  },
  page: { backgroundColor: colors.background },
  player: {
    borderLeftWidth: sizes.drawerBorderWidth,
    borderColor: tints.drawerPlayerEdge,
    backgroundColor: tints.drawerPlayerPanel,
    boxShadow: `0 25px 50px -12px ${tints.drawerShadow}`,
  },
  motion: {
    transitionProperty: "transform",
    transitionTimingFunction: motion.easeOut,
  },
  entering: { transitionDuration: sizes.drawerEnterDuration },
  leaving: { transitionDuration: sizes.drawerExitDuration },
  /** Under the finger. */
  dragged: { transitionDuration: "0s" },
})

export const drawerScrim = drawerFace.image(scrimImage())
