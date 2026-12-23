import { css } from "react-strict-dom"

import { media, sizes, text } from "./values.css"

/** Web: the type roles the controls use, in the faces the host page loads. */
export const roles = css.create({
  bodySm: {
    fontFamily: text.sans,
    fontWeight: text.bodySmWeight,
    fontSize: text.bodySmSize,
    lineHeight: text.bodySmLineHeight,
    letterSpacing: text.bodySmTracking,
  },
  body: {
    fontFamily: text.sans,
    fontWeight: text.bodyWeight,
    fontSize: text.bodySize,
    lineHeight: text.bodyLineHeight,
    letterSpacing: text.bodyTracking,
  },
  bodyStrong: {
    fontFamily: text.sans,
    fontWeight: text.bodyStrongWeight,
    fontSize: text.bodyStrongSize,
    lineHeight: text.bodyStrongLineHeight,
    letterSpacing: text.bodyStrongTracking,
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
  eyebrowSm: {
    fontFamily: text.sans,
    fontWeight: text.eyebrowSmWeight,
    fontSize: text.eyebrowSmSize,
    lineHeight: text.eyebrowSmLineHeight,
    letterSpacing: text.eyebrowSmTracking,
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
  tag: {
    fontFamily: text.mono,
    fontWeight: text.tagWeight,
    fontSize: text.tagSize,
    lineHeight: text.tagLineHeight,
    letterSpacing: text.tagTracking,
    textTransform: "uppercase",
  },
})

/** `metadata` in a line taller than its letters, which a browser centres by itself. */
export const looseMetadata = undefined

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
