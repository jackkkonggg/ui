import type { ReactNode } from "react"
import { css, html } from "react-strict-dom"

import { FocusRing } from "../focus-ring"
import { IconContext } from "../icon-context"
import { motion } from "../motion.css"
import { segments as recipe } from "../recipes"
import { roles } from "../text"
import { colors, media, sizes } from "../values.css"

export type Segment = Readonly<{
  value: string
  /** Its words, or the name of its icon. */
  label: string
  icon?: ReactNode
  selected: boolean
  onPress: () => void
}>

export type SegmentsProps = {
  label: string
  /** All with icons, or all in words. */
  items: readonly Segment[]
}

/**
 * One choice of a few, side by side in a hairline box. Icons stand as tall as the row they are in, the chosen one on
 * white; words are smaller and stand apart, the chosen one on grey.
 */
export const segmentsBox = (icons: boolean) => [
  styles.box,
  icons ? styles.icons : styles.words,
]

export function SegmentFace({
  icon,
  selected,
  hovered = false,
  focused,
  touch = false,
  children,
}: {
  icon?: ReactNode
  selected: boolean
  /** A host without `:hover` says so. */
  hovered?: boolean
  /** Left out in a browser, which shows the ring itself. */
  focused?: boolean
  touch?: boolean
  children: string
}) {
  const pictured = icon !== undefined
  return (
    <html.div
      style={[
        styles.segment,
        pictured ? styles.icon : styles.word,
        touch && !pictured && styles.wordTouch,
        selected
          ? pictured
            ? styles.iconChosen
            : styles.wordChosen
          : hovered && styles.hovered,
      ]}
    >
      {pictured ? (
        <IconContext
          value={{
            size: recipe.glyph,
            color: selected ? colors.background : colors.foreground,
          }}
        >
          {icon}
        </IconContext>
      ) : (
        <html.span style={[roles.label, styles.name]}>{children}</html.span>
      )}
      <FocusRing visible={focused} />
    </html.div>
  )
}

const styles = css.create({
  box: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    boxShadow: `inset 0 0 0 ${sizes.segmentsBorderWidth} ${colors.border}`,
  },
  icons: { height: sizes.segmentsIconSize },
  words: {
    gap: sizes.segmentsGap,
    padding: { default: sizes.segmentsInset, [media.coarse]: 0 },
  },
  segment: {
    position: "relative",
    boxSizing: "border-box",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: colors.foreground,
    transitionProperty: "background-color, color",
    transitionDuration: motion.snapDuration,
    transitionTimingFunction: motion.easeOut,
  },
  icon: { width: sizes.segmentsIconSize, height: sizes.segmentsIconSize },
  word: {
    height: {
      default: sizes.segmentsHeight,
      [media.coarse]: sizes.segmentsTouchHeight,
    },
    paddingInlineStart: sizes.segmentsPaddingX,
    paddingInlineEnd: sizes.segmentsPaddingX,
  },
  wordTouch: { height: sizes.segmentsTouchHeight },
  hovered: { backgroundColor: colors.muted },
  iconChosen: {
    backgroundColor: colors.foreground,
    color: colors.background,
  },
  wordChosen: { backgroundColor: colors.muted },
  name: {
    fontSize: sizes.segmentsFontSize,
    lineHeight: sizes.segmentsLineHeight,
  },
})
