import { css } from "react-strict-dom"

import { sizes, tints } from "./values.css"

const RING = `0 0 0 ${sizes.focusRingWidth}`

/**
 * Web: the ring as a shadow of the control's own box. A box standing outside the control would give a scroller around
 * it something to scroll to, even while hidden.
 */
export const ringLine = css.create({
  box: { top: 0, right: 0, bottom: 0, left: 0 },
  wide: {
    left: `-${sizes.focusRingSideRoom}`,
    right: `-${sizes.focusRingSideRoom}`,
  },
  normal: { boxShadow: `${RING} ${tints.focusRing}` },
  danger: { boxShadow: `${RING} ${tints.focusRingDanger}` },
  warning: { boxShadow: `${RING} ${tints.focusRingWarning}` },
  radius: (radius: number) => ({ borderRadius: radius }),
})
