import { css } from "react-strict-dom"

import { sizes } from "./values.css"

/** Web: blurs what is behind a translucent mark over artwork. */
export const frosted = css.create({
  mark: { backdropFilter: `blur(${sizes.tagArtBlur})` },
}).mark
