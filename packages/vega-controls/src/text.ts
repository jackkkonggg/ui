import { css } from "react-strict-dom"

import { text } from "./values.css"

/** Web: the type roles the controls use, in the faces the host page loads. */
export const roles = css.create({
  bodySm: {
    fontFamily: text.sans,
    fontWeight: text.bodySmWeight,
    fontSize: text.bodySmSize,
    lineHeight: text.bodySmLineHeight,
    letterSpacing: text.bodySmTracking,
  },
  labelStrong: {
    fontFamily: text.sans,
    fontWeight: text.labelStrongWeight,
    fontSize: text.labelStrongSize,
    lineHeight: text.labelStrongLineHeight,
    letterSpacing: text.labelStrongTracking,
  },
  metadata: {
    fontFamily: text.mono,
    fontWeight: text.metadataWeight,
    fontSize: text.metadataSize,
    lineHeight: text.metadataLineHeight,
    letterSpacing: text.metadataTracking,
    fontVariant: "tabular-nums",
  },
})

/** How prose breaks, which only a browser chooses. */
export const breaks = css.create({
  /** A word wider than its box overflows it whole, instead of strict-dom's `break-word`. */
  wholeWords: { wordWrap: "normal" },
  /** No lone last word. SAFETY: StyleX compiles the literal it reads through the cast. */
  pretty: { textWrap: "pretty" as "wrap" },
})
