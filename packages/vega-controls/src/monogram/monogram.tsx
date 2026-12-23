"use client"

import { useState } from "react"
import { css, html } from "react-strict-dom"

import { CountBadge } from "../count-badge/count-badge"
import { layers } from "../layers"
import { motion } from "../motion.css"
import { looseMetadata, roles } from "../text"
import { colors, media, sizes, tints } from "../values.css"

/** A person as a square: their initial, or their picture. What it stands beside names them, so it is hidden itself. */
export function Monogram({
  initial,
  imageUrl,
  size = "md",
  tone = "plate",
  active = false,
  hovered = false,
  count,
  testId,
}: {
  /** Empty while the person is not known yet. */
  initial: string
  /** Shown in place of the initial, unless it cannot be read. */
  imageUrl?: string
  /** `row` stands in the account row of a Mac window's sidebar; `header` grows for a finger. */
  size?: "row" | "sm" | "md" | "header" | "lg"
  /** `solid` marks the viewer among others. */
  tone?: "plate" | "solid"
  /** The page it opens is the one shown. */
  active?: boolean
  /** The control around it is under the pointer. */
  hovered?: boolean
  /** What waits unread, on its corner. */
  count?: string
  testId?: string
}) {
  const [failed, setFailed] = useState<string>()
  const pictured = imageUrl !== undefined && imageUrl !== failed
  return (
    <html.div
      aria-hidden
      data-testid={testId}
      style={[
        styles.square,
        squares[size],
        tone === "solid"
          ? styles.solid
          : active
            ? styles.active
            : hovered
              ? styles.lit
              : styles.plate,
      ]}
    >
      {pictured ? (
        <html.img
          alt=""
          src={imageUrl}
          onError={() => setFailed(imageUrl)}
          style={[layers.fill, styles.picture]}
        />
      ) : (
        <html.span style={[roles.metadata, styles.initial, looseMetadata]}>
          {initial.toUpperCase()}
        </html.span>
      )}
      {count !== undefined && (
        <html.div style={styles.badge}>
          <CountBadge>{count}</CountBadge>
        </html.div>
      )}
    </html.div>
  )
}

const BADGE = `-${sizes.monogramBadgeOffset}`
const styles = css.create({
  square: {
    position: "relative",
    boxSizing: "border-box",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    borderWidth: sizes.monogramBorderWidth,
    borderStyle: "solid",
    transitionProperty: "background-color, border-color",
    transitionDuration: motion.uiDuration,
    transitionTimingFunction: motion.easeOut,
  },
  plate: {
    borderColor: tints.monogramEdge,
    backgroundColor: tints.monogramFill,
    color: tints.monogramLetter,
  },
  lit: {
    borderColor: tints.monogramEdgeLit,
    backgroundColor: tints.monogramFillLit,
    color: tints.monogramLetter,
  },
  active: {
    borderColor: colors.foreground,
    backgroundColor: tints.monogramFillActive,
    color: tints.monogramLetter,
  },
  solid: {
    borderColor: colors.foreground,
    backgroundColor: colors.foreground,
    color: colors.background,
  },
  initial: {
    fontSize: sizes.monogramFontSize,
    lineHeight: sizes.monogramLineHeight,
  },
  picture: { width: "100%", height: "100%", objectFit: "cover" },
  badge: { position: "absolute", top: BADGE, right: BADGE, display: "flex" },
})

const squares = css.create({
  row: { width: sizes.monogramRow, height: sizes.monogramRow },
  sm: { width: sizes.monogramSmall, height: sizes.monogramSmall },
  md: { width: sizes.monogramMedium, height: sizes.monogramMedium },
  header: {
    width: {
      default: sizes.monogramHeader,
      [media.coarse]: sizes.monogramHeaderTouch,
    },
    height: {
      default: sizes.monogramHeader,
      [media.coarse]: sizes.monogramHeaderTouch,
    },
  },
  lg: { width: sizes.monogramLarge, height: sizes.monogramLarge },
})
