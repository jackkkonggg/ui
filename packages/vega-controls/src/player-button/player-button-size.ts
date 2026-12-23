import { css } from "react-strict-dom"

import { media, sizes } from "../values.css"

/** A browser on a phone has no room for a row of full-size player buttons. */
export const playerButtonSize = css.create({
  box: {
    height: {
      default: sizes.playerButtonPhoneHeight,
      [media.smUp]: sizes.playerButtonHeight,
    },
    minWidth: {
      default: sizes.playerButtonPhoneHeight,
      [media.smUp]: sizes.playerButtonHeight,
    },
  },
  /** Words that leave where the row is short of room, to a glyph that says as much. */
  folds: { display: { default: "none", [media.smUp]: "flex" } },
  worded: {
    paddingInlineStart: sizes.playerButtonPaddingX,
    paddingInlineEnd: sizes.playerButtonPaddingX,
  },
  wordedWide: {
    paddingInlineStart: {
      default: 0,
      [media.smUp]: sizes.playerButtonPaddingX,
    },
    paddingInlineEnd: { default: 0, [media.smUp]: sizes.playerButtonPaddingX },
  },
})
