import { css } from "react-strict-dom"

import { touchPress as recipe } from "./recipes"
import { sizes } from "./values.css"

/** The press of a row, a poster or a link under a finger: it fades while held. */
export const touchPress = css.create({
  press: { opacity: { default: 1, ":active": sizes.touchPressOpacity } },
}).press

/** The same fade for an app's own native `Pressable`, which has no `:active`. */
export const touchPressed = { opacity: recipe.opacity }
