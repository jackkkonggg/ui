import type { ReactNode } from "react"
import { css, html } from "react-strict-dom"

import { motion } from "../motion.css"
import { roles } from "../text"
import { colors, media, sizes, tints } from "../values.css"

/**
 * The sheet as it looks, every value from the tokens' `sheet` recipe, and how it moves where the browser runs it. React
 * Native drives the same rise and fall from one value (`sheet.native.tsx`), which a finger can take over half way.
 */
export const sheetFace = css.create({
  scrim: {
    transitionProperty: "opacity",
    transitionTimingFunction: "linear",
    transitionDuration: sizes.sheetScrimDuration,
  },
  scrimShown: { opacity: 1 },
  scrimHidden: { opacity: 0 },
  pageScrim: { backgroundColor: tints.sheetPageScrim },
  playerScrim: { backgroundColor: tints.sheetPlayerScrim },
  panel: {
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    borderWidth: 0,
    borderTopWidth: sizes.sheetBorderWidth,
    borderStyle: "solid",
    color: colors.foreground,
  },
  page: { backgroundColor: colors.popover, borderColor: colors.border },
  player: {
    backgroundColor: tints.sheetPlayerPanel,
    borderColor: tints.sheetPlayerEdge,
    boxShadow: `0 -20px 50px ${tints.sheetPlayerShadow}`,
  },
  motion: {
    transitionProperty: "transform",
    transitionTimingFunction: motion.easeOut,
  },
  rising: { transitionDuration: sizes.sheetRiseDuration },
  falling: { transitionDuration: sizes.sheetFallDuration },
  /** Under the finger. */
  dragged: { transitionDuration: "0s" },
})

export function SheetHandle({ phone = false }: { phone?: boolean }) {
  return (
    <html.div
      data-slot="sheet-handle"
      style={[styles.handle, phone && styles.phoneHandle]}
    />
  )
}

/** The sheet's words, inside whatever the host needs to name the sheet by them. `phone`: a page's heading, larger. */
export function SheetTitleFace({
  phone = false,
  children,
}: {
  phone?: boolean
  children: ReactNode
}) {
  return (
    <html.span style={[roles.bodyStrong, phone && styles.phoneTitle]}>
      {children}
    </html.span>
  )
}

export function SheetDescriptionFace({ children }: { children: ReactNode }) {
  return (
    <html.span style={[roles.bodySm, styles.description]}>{children}</html.span>
  )
}

const styles = css.create({
  handle: {
    alignSelf: "center",
    width: sizes.sheetHandleWidth,
    height: sizes.sheetHandleHeight,
    borderRadius: sizes.sheetHandleHeight,
    backgroundColor: tints.sheetHandle,
  },
  phoneHandle: {
    width: sizes.sheetPhoneHandleWidth,
    height: sizes.sheetPhoneHandleHeight,
    borderRadius: 0,
  },
  phoneTitle: {
    fontWeight: 700,
    fontSize: {
      default: sizes.sheetPhoneTitleSize,
      [media.smUp]: sizes.sheetPhoneWideTitleSize,
    },
    lineHeight: {
      default: sizes.sheetPhoneTitleLineHeight,
      [media.smUp]: sizes.sheetPhoneWideTitleLineHeight,
    },
    letterSpacing: {
      default: sizes.sheetPhoneTitleTracking,
      [media.smUp]: sizes.sheetPhoneWideTitleTracking,
    },
    position: "relative",
    top: sizes.sheetPhoneTitleShift,
  },
  description: { color: colors.mutedForeground },
})
