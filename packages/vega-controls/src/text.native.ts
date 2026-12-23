import { css, type StaticStyles } from "react-strict-dom"

import { media, sizes, text } from "./values.css"

/** React Native: the type roles the controls use, by the PostScript names the app registers. */
export const roles = css.create({
  note: {
    fontFamily: text.noteNativeFamily,
    fontWeight: text.noteNativeWeight,
    fontSize: text.noteSize,
    lineHeight: text.noteLineHeight,
    letterSpacing: text.noteTracking,
  },
  body: {
    fontFamily: text.bodyNativeFamily,
    fontWeight: text.bodyNativeWeight,
    fontSize: text.bodySize,
    lineHeight: text.bodyLineHeight,
    letterSpacing: text.bodyTracking,
  },
  title: {
    fontFamily: text.titleNativeFamily,
    fontWeight: text.titleNativeWeight,
    fontSize: text.titleSize,
    lineHeight: text.titleLineHeight,
    letterSpacing: text.titleTracking,
  },
  itemTitle: {
    fontFamily: text.itemTitleNativeFamily,
    fontWeight: text.itemTitleNativeWeight,
    fontSize: text.itemTitleSize,
    lineHeight: text.itemTitleLineHeight,
    letterSpacing: text.itemTitleTracking,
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
  data: {
    fontFamily: text.dataNativeFamily,
    fontWeight: text.dataNativeWeight,
    fontSize: text.dataSize,
    lineHeight: text.dataLineHeight,
    letterSpacing: text.dataTracking,
    fontVariant: "tabular-nums",
    position: "relative",
    top: text.dataShift,
  },
  stamp: {
    fontFamily: text.stampNativeFamily,
    fontWeight: text.stampNativeWeight,
    fontSize: text.stampSize,
    lineHeight: text.stampLineHeight,
    letterSpacing: text.stampTracking,
    fontVariant: "tabular-nums",
    textTransform: "uppercase",
    position: "relative",
    top: text.stampShift,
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
})

/** `data` in a line taller than its letters. React Native stands them on its foot, so they go up to the middle. */
export const looseData = css.create({
  line: { top: text.dataLooseShift },
}).line

/** A tag's letters in a line no taller than they are. React Native hangs them from its top, so they come down to the middle. */
export const tightTag = css.create({
  line: { lineHeight: sizes.tagArtLineHeight, top: text.stampTightShift },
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
