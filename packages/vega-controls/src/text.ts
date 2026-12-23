import { css } from "react-strict-dom"

import { media, sizes, text } from "./values.css"

/** Web: the type roles the controls use, in the faces the host page loads. */
export const roles = css.create({
  note: {
    fontFamily: text.sans,
    fontWeight: text.noteWeight,
    fontSize: text.noteSize,
    lineHeight: text.noteLineHeight,
    letterSpacing: text.noteTracking,
  },
  body: {
    fontFamily: text.sans,
    fontWeight: text.bodyWeight,
    fontSize: text.bodySize,
    lineHeight: text.bodyLineHeight,
    letterSpacing: text.bodyTracking,
  },
  title: {
    fontFamily: text.sans,
    fontWeight: text.titleWeight,
    fontSize: text.titleSize,
    lineHeight: text.titleLineHeight,
    letterSpacing: text.titleTracking,
  },
  itemTitle: {
    fontFamily: text.sans,
    fontWeight: text.itemTitleWeight,
    fontSize: text.itemTitleSize,
    lineHeight: text.itemTitleLineHeight,
    letterSpacing: text.itemTitleTracking,
  },
  caption: {
    fontFamily: text.sans,
    fontWeight: text.captionWeight,
    fontSize: text.captionSize,
    lineHeight: text.captionLineHeight,
    letterSpacing: text.captionTracking,
  },
  label: {
    fontFamily: text.sans,
    fontWeight: text.labelWeight,
    fontSize: text.labelSize,
    lineHeight: text.labelLineHeight,
    letterSpacing: text.labelTracking,
  },
  data: {
    fontFamily: text.mono,
    fontWeight: text.dataWeight,
    fontSize: text.dataSize,
    lineHeight: text.dataLineHeight,
    letterSpacing: text.dataTracking,
    fontVariant: "tabular-nums",
  },
  stamp: {
    fontFamily: text.mono,
    fontWeight: text.stampWeight,
    fontSize: text.stampSize,
    lineHeight: text.stampLineHeight,
    letterSpacing: text.stampTracking,
    fontVariant: "tabular-nums",
    textTransform: "uppercase",
  },
  heading: {
    fontFamily: text.sans,
    fontWeight: text.headingWeight,
    fontSize: { default: text.headingSize, [media.smUp]: text.headingSmUpSize },
    lineHeight: {
      default: text.headingLineHeight,
      [media.smUp]: text.headingSmUpLineHeight,
    },
    letterSpacing: {
      default: text.headingTracking,
      [media.smUp]: text.headingSmUpTracking,
    },
  },
})

/** `data` in a line taller than its letters, which a browser centres by itself. */
export const looseData = undefined

/** A tag's letters in a line no taller than they are, where they are centred in it. */
export const tightTag = css.create({
  line: { lineHeight: sizes.tagArtLineHeight, whiteSpace: "nowrap" },
}).line

/** How prose breaks, which only a browser chooses. */
export const breaks = css.create({
  /** A word wider than its box overflows it whole, instead of strict-dom's `break-word`. */
  wholeWords: { wordWrap: "normal" },
  /** No lone last word. SAFETY: StyleX compiles the literal it reads through the cast. */
  pretty: { textWrap: "pretty" as "wrap" },
  /** A heading's lines as long as each other. */
  balance: { textWrap: "balance" },
  /** Keeps the line breaks the text itself has. */
  ownLines: { whiteSpace: "pre-line" },
})

/** One line, cut with an ellipsis. */
export const oneLine = css.create({
  line: {
    display: "block",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
}).line

/** Text cut after so many lines, which a browser does only in this older kind of box. */
export const clamp = css.create({
  two: {
    display: "-webkit-box",
    WebkitBoxOrient: "vertical",
    WebkitLineClamp: 2,
    overflow: "hidden",
  },
})
