import { css, html } from "react-strict-dom"

import { colors, sizes, tints } from "../values.css"

/**
 * - `ok`: in order. `ready`: here, and can be played. `on`: at work now.
 * - `warn`: needs a look. `failed`: did not work.
 * - `idle`: nothing going on. `none`, a hollow ring: not set up.
 */
export type StatusTone =
  | "ok"
  | "ready"
  | "on"
  | "warn"
  | "failed"
  | "idle"
  | "none"

/** A round mark in the colour of a state, beside the words that name it. */
export function StatusDot({
  tone,
  small = false,
}: {
  tone: StatusTone
  /** On a button's glyph, which has no room for more. */
  small?: boolean
}) {
  return (
    <html.div
      aria-hidden
      style={[styles.dot, small && styles.small, tones[tone]]}
    />
  )
}

const styles = css.create({
  dot: {
    boxSizing: "border-box",
    width: sizes.statusDotSize,
    height: sizes.statusDotSize,
    borderRadius: sizes.statusDotSize,
    flexShrink: 0,
    borderWidth: sizes.statusDotBorderWidth,
    borderStyle: "solid",
    borderColor: "transparent",
  },
  small: { width: sizes.statusDotSmall, height: sizes.statusDotSmall },
})

const tones = css.create({
  ok: { backgroundColor: tints.statusDotOk },
  ready: { backgroundColor: tints.statusDotReady },
  on: { backgroundColor: colors.foreground },
  warn: { backgroundColor: colors.signalDegraded },
  failed: { backgroundColor: colors.signalUnavailable },
  idle: { backgroundColor: tints.statusDotIdle },
  none: { borderColor: tints.statusDotNone },
})
