import { css, type StaticStyles } from "react-strict-dom"

import { media, sizes, text } from "./values.css"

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
  heading: {
    fontFamily: text.headingNativeFamily,
    fontWeight: text.headingNativeWeight,
    fontSize: { default: text.headingSize, [media.smUp]: text.headingSmUpSize },
    lineHeight: {
      default: text.headingLineHeight,
      [media.smUp]: text.headingSmUpLineHeight,
    },
    letterSpacing: {
      default: text.headingTracking,
      [media.smUp]: text.headingSmUpTracking,
    },
    position: "relative",
    top: { default: text.headingShift, [media.smUp]: text.headingSmUpShift },
  },
  tag: {
    fontFamily: text.tagNativeFamily,
    fontWeight: text.tagNativeWeight,
    fontSize: text.tagSize,
    lineHeight: text.tagLineHeight,
    letterSpacing: text.tagTracking,
    textTransform: "uppercase",
    position: "relative",
    top: text.tagShift,
  },
})

/** `metadata` in a line taller than its letters. React Native stands them on its foot, so they go up to the middle. */
export const looseMetadata = css.create({
  line: { top: text.metadataLooseShift },
}).line

/** A tag's letters in a line no taller than they are. React Native hangs them from its top, so they come down to the middle. */
export const tightTag = css.create({
  line: { lineHeight: sizes.tagArtLineHeight, top: text.tagTightShift },
}).line

/** React Native breaks lines its own way and has none of these properties. */
export const breaks = {
  wholeWords: undefined,
  pretty: undefined,
  balance: undefined,
  ownLines: undefined,
} as const

/**
 * One line, cut with an ellipsis: React Native's `numberOfLines`, which strict-dom draws and its types leave out of a
 * text's style.
 */
export const oneLine = css.create({ line: { lineClamp: 1 } })
  .line as unknown as StaticStyles

/** Text cut after so many lines, typed as `oneLine` is. */
export const clamp = css.create({
  two: { lineClamp: 2 },
}) as unknown as Readonly<Record<"two", StaticStyles>>
