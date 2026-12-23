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
  body: {
    fontFamily: text.bodyNativeFamily,
    fontWeight: text.bodyNativeWeight,
    fontSize: text.bodySize,
    lineHeight: text.bodyLineHeight,
    letterSpacing: text.bodyTracking,
  },
  bodyStrong: {
    fontFamily: text.bodyStrongNativeFamily,
    fontWeight: text.bodyStrongNativeWeight,
    fontSize: text.bodyStrongSize,
    lineHeight: text.bodyStrongLineHeight,
    letterSpacing: text.bodyStrongTracking,
  },
  caption: {
    fontFamily: text.captionNativeFamily,
    fontWeight: text.captionNativeWeight,
    fontSize: text.captionSize,
    lineHeight: text.captionLineHeight,
    letterSpacing: text.captionTracking,
  },
  label: {
    fontFamily: text.labelNativeFamily,
    fontWeight: text.labelNativeWeight,
    fontSize: text.labelSize,
    lineHeight: text.labelLineHeight,
    letterSpacing: text.labelTracking,
  },
  eyebrowSm: {
    fontFamily: text.eyebrowSmNativeFamily,
    fontWeight: text.eyebrowSmNativeWeight,
    fontSize: text.eyebrowSmSize,
    lineHeight: text.eyebrowSmLineHeight,
    letterSpacing: text.eyebrowSmTracking,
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

/** Text cut after so many lines, typed as `oneLine` is. */
export const clamp = css.create({
  one: { lineClamp: 1 },
  two: { lineClamp: 2 },
}) as unknown as Readonly<Record<"one" | "two", StaticStyles>>
