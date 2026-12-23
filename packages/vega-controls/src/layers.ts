import { css } from "react-strict-dom"

/** React Native's `box-none`, which its styles accept and StyleX's CSS types do not list. A browser drops the value. */
const BOX_NONE = "box-none" as unknown as "none"

/** Box helpers: a layer that fills its parent, one the pointer passes through, one that only holds a place. */
export const layers = css.create({
  fill: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  inert: { pointerEvents: "none" },
  passThrough: { pointerEvents: BOX_NONE },
  row: { display: "flex", flexDirection: "row" },
  column: { display: "flex", flexDirection: "column" },
})
