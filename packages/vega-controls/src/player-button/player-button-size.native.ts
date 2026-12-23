import { css } from "react-strict-dom"

import { sizes } from "../values.css"

/** React Native: fingers and the pointer both get the full size. */
export const playerButtonSize = css.create({
  box: {
    height: sizes.playerButtonHeight,
    minWidth: sizes.playerButtonHeight,
  },
  folds: { display: "flex" },
  worded: {
    paddingInlineStart: sizes.playerButtonPaddingX,
    paddingInlineEnd: sizes.playerButtonPaddingX,
  },
  wordedWide: {
    paddingInlineStart: sizes.playerButtonPaddingX,
    paddingInlineEnd: sizes.playerButtonPaddingX,
  },
})
