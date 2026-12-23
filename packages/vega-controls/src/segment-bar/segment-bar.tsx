import { css, html } from "react-strict-dom"

import { colors, sizes, tints } from "../values.css"

/** How strongly a part shows, strongest first; `free` is what nothing has taken. */
export type SegmentTone =
  | "strong"
  | "soft"
  | "subtle"
  | "faint"
  | "ghost"
  | "free"

/** One bar in shares: what holds this much of something. A slit stands between two parts. */
export function SegmentBar({
  segments,
  label,
}: {
  /** From the left. `share` is against the others; a part with none is left out. */
  segments: readonly { key: string; share: number; tone: SegmentTone }[]
  /** The bar's name, where no words beside it say what it shows. */
  label?: string
}) {
  const shown = segments.filter(({ share }) => share > 0)
  return (
    <html.div
      role={label === undefined ? undefined : "img"}
      aria-label={label}
      style={styles.bar}
    >
      {shown.map(({ key, share, tone }, index) => (
        <html.div
          key={key}
          style={[
            styles.share(share),
            tones[tone],
            index < shown.length - 1 && styles.slit,
          ]}
        />
      ))}
    </html.div>
  )
}

/** A part's colour, beside its name in the words under the bar. */
export function SegmentSwatch({ tone }: { tone: SegmentTone }) {
  return <html.div aria-hidden style={[styles.swatch, tones[tone]]} />
}

const tones = css.create({
  strong: { backgroundColor: colors.foreground },
  soft: { backgroundColor: tints.segmentSoft },
  subtle: { backgroundColor: tints.segmentSubtle },
  faint: { backgroundColor: tints.segmentFaint },
  ghost: { backgroundColor: tints.segmentGhost },
  free: { backgroundColor: tints.segmentFree },
})

const styles = css.create({
  bar: {
    display: "flex",
    flexDirection: "row",
    width: "100%",
    height: sizes.segmentBarHeight,
    overflow: "hidden",
  },
  share: (share: number) => ({
    flexGrow: share,
    flexShrink: 0,
    flexBasis: 0,
  }),
  slit: {
    borderRightWidth: sizes.segmentBarSlit,
    borderRightStyle: "solid",
    borderRightColor: colors.background,
  },
  swatch: {
    width: sizes.segmentBarSwatch,
    height: sizes.segmentBarSwatch,
    flexShrink: 0,
  },
})
