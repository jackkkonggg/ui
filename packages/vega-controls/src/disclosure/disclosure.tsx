"use client"

import { useState, type ReactNode } from "react"
import { css, html } from "react-strict-dom"

import { Caret } from "../fitted"
import { FocusRing } from "../focus-ring"
import { IconContext } from "../icon-context"
import { layers } from "../layers"
import { motion } from "../motion.css"
import { PressTarget } from "../press-target"
import { disclosure as recipe } from "../recipes"
import { colors, sizes, tints } from "../values.css"
import { DisclosurePanel } from "./disclosure-panel"

export type DisclosureProps = {
  /** The trigger's content; the caret is drawn after it. */
  summary: ReactNode
  /**
   * The trigger's box: `plain` spans the row with its caret at the end, `card` adds a card's padding and height, and
   * `inline` is only as wide as its words, with the caret beside them.
   */
  triggerStyle?: "card" | "plain" | "inline"
  /** Room at the content's sides, inside its clip (`DisclosurePanel`). */
  gutter?: boolean
  /** Open as it first shows. */
  defaultOpen?: boolean
  /** A control beside the trigger, such as the switch of what it opens. */
  aside?: ReactNode
  children: ReactNode
}

/**
 * A summary that opens and closes the content under it: the trigger is the button, its caret turns when open, and it
 * brightens under the pointer.
 */
export function Disclosure({
  summary,
  triggerStyle = "plain",
  gutter,
  defaultOpen = false,
  aside,
  children,
}: DisclosureProps) {
  const [open, setOpen] = useState(defaultOpen)
  const [hovered, setHovered] = useState(false)
  const inline = triggerStyle === "inline"
  const card = triggerStyle === "card"
  const trigger = (
    <PressTarget
      expanded={open}
      onPress={() => setOpen((current) => !current)}
      onHover={setHovered}
      style={[
        styles.trigger,
        card && styles.card,
        inline && styles.inline,
        hovered && (card ? styles.cardHover : styles.lit),
      ]}
    >
      {({ focused }) => (
        <>
          <html.div style={[layers.column, styles.summary]}>{summary}</html.div>
          <IconContext
            value={{
              color: inline
                ? hovered
                  ? colors.foreground
                  : tints.disclosureInline
                : tints.disclosureCaret,
            }}
          >
            <html.div style={[styles.caret, !inline && styles.faint]}>
              <Caret
                open={open}
                size={inline ? recipe.inlineCaret : recipe.caret}
              />
            </html.div>
          </IconContext>
          <FocusRing visible={focused} />
        </>
      )}
    </PressTarget>
  )
  return (
    <html.div style={layers.column}>
      {aside === undefined ? (
        trigger
      ) : (
        <html.div style={[layers.row, styles.beside]}>
          <html.div style={styles.fills}>{trigger}</html.div>
          {aside}
        </html.div>
      )}
      <DisclosurePanel open={open} gutter={gutter}>
        {children}
      </DisclosurePanel>
    </html.div>
  )
}

const styles = css.create({
  trigger: {
    position: "relative",
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: sizes.disclosureGap,
    width: "100%",
    padding: 0,
    borderWidth: 0,
    backgroundColor: "transparent",
    color: tints.disclosureRest,
    textAlign: "start",
    cursor: "pointer",
    transitionProperty: "background-color, color",
    transitionDuration: motion.snapDuration,
    transitionTimingFunction: motion.easeOut,
  },
  inline: {
    alignSelf: "flex-start",
    justifyContent: "flex-start",
    width: "auto",
    gap: sizes.disclosureInlineGap,
    color: tints.disclosureInline,
  },
  card: {
    boxSizing: "border-box",
    minHeight: sizes.disclosureCardHeight,
    paddingInlineStart: sizes.disclosureCardPaddingX,
    paddingInlineEnd: sizes.disclosureCardPaddingX,
    paddingTop: sizes.disclosureCardPaddingY,
    paddingBottom: sizes.disclosureCardPaddingY,
    gap: sizes.disclosureCardGap,
    color: colors.foreground,
  },
  cardHover: { backgroundColor: tints.disclosureCardHover },
  lit: { color: colors.foreground },
  beside: { alignItems: "center", gap: sizes.disclosureGap },
  fills: { flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0 },
  summary: { flexShrink: 1, minWidth: 0 },
  caret: { display: "flex", flexShrink: 0 },
  faint: { color: tints.disclosureCaret },
})
