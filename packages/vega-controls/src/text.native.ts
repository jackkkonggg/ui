import { css, type StaticStyles } from "react-strict-dom"

import { text } from "./values.css"

/** React Native: the type roles the controls use, by the PostScript names the app registers. */
export const roles = css.create({
  bodySm: {
    fontFamily: text.bodySmNativeFamily,
    fontWeight: text.bodySmNativeWeight,
    fontSize: text.bodySmSize,
    lineHeight: text.bodySmLineHeight,
    letterSpacing: text.bodySmTracking,
  },
  labelStrong: {
    fontFamily: text.labelStrongNativeFamily,
    fontWeight: text.labelStrongNativeWeight,
    fontSize: text.labelStrongSize,
    lineHeight: text.labelStrongLineHeight,
    letterSpacing: text.labelStrongTracking,
  },
  metadata: {
    fontFamily: text.metadataNativeFamily,
    fontWeight: text.metadataNativeWeight,
    fontSize: text.metadataSize,
    lineHeight: text.metadataLineHeight,
    letterSpacing: text.metadataTracking,
    fontVariant: "tabular-nums",
    position: "relative",
    top: text.metadataShift,
  },
})

/** React Native breaks lines its own way and has neither property. */
export const breaks = { wholeWords: undefined, pretty: undefined } as const

/**
 * One line, cut with an ellipsis: React Native's `numberOfLines`, which strict-dom draws and its types leave out of a
 * text's style.
 */
export const oneLine = css.create({ line: { lineClamp: 1 } })
  .line as unknown as StaticStyles
