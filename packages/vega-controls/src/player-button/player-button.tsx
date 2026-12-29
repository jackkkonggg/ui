"use client"

import { useState, type ReactNode } from "react"
import { css, html } from "react-strict-dom"

import { FocusRing } from "../focus-ring"
import { IconContext } from "../icon-context"
import { PressTarget } from "../press-target"
import type { PressTargetProps } from "../press-target.types"
import { pressable } from "../pressable"
import { playerButton as recipe } from "../recipes"
import { roles } from "../text"
import { colors, sizes, tints } from "../values.css"
import { playerButtonSize } from "./player-button-size"

export type PlayerButtonProps = Pick<
  PressTargetProps,
  "href" | "onPress" | "testId" | "disabled" | "popup" | "shortcuts" | "marks"
> & {
  /** Its name; without `text` nothing else says what it does. */
  label: string
  /** An `Icon`, which takes its size and colour from the button. */
  icon?: ReactNode
  /** Words beside the glyph, or alone. */
  text?: ReactNode
  /** `md`: words on their own, away from the transport. */
  size?: "md" | "lg"
  /** The words leave on a phone, and the glyph stays. */
  folds?: boolean
  /** The play button's white plate. */
  solid?: boolean
  /** What it opens is open: it stands on the white plate and keeps still. */
  expanded?: boolean
  /** The way out of the page, at full strength. */
  strong?: boolean
  /** Straight on the picture, with no scrim behind it. */
  backed?: boolean
}

/** A button over video: a hairline box that fills under the pointer and turns white while what it opened is open. */
export function PlayerButton({
  label,
  icon,
  text,
  size = "lg",
  folds = false,
  solid = false,
  expanded,
  strong = false,
  backed = false,
  disabled = false,
  marks,
  ...target
}: PlayerButtonProps) {
  const [over, setOver] = useState(false)
  const hovered = over && !disabled
  const open = expanded === true
  const words = size === "md" ? [roles.label, styles.label] : roles.label
  const plate = solid || open
  const color = plate
    ? colors.background
    : hovered || strong || backed
      ? colors.foreground
      : tints.playerButtonLabel
  return (
    <PressTarget
      {...target}
      marks={{ "data-player-control": "transport", ...marks }}
      label={label}
      disabled={disabled}
      expanded={expanded}
      onHover={setOver}
      style={[
        roles.label,
        styles.box,
        size === "md" ? styles.md : playerButtonSize.box,
        text !== undefined &&
          size === "lg" &&
          (folds ? playerButtonSize.wordedWide : playerButtonSize.worded),
        plate
          ? [styles.plate, solid && hovered && styles.plateLit]
          : [
              styles.clear,
              backed && styles.backed,
              hovered && (backed ? styles.backedLit : styles.lit),
            ],
        plate
          ? styles.onPlate
          : hovered || strong || backed
            ? styles.bright
            : styles.soft,
        disabled && styles.disabled,
        pressable(hovered, open ? "still" : "control"),
      ]}
    >
      {({ focused }) => (
        <>
          <IconContext
            value={{
              size: size === "md" ? recipe.wordsGlyph : recipe.glyph,
              color,
            }}
          >
            {icon}
          </IconContext>
          {text !== undefined && (
            <html.div style={[styles.words, folds && playerButtonSize.folds]}>
              {typeof text === "string" ? (
                <html.span style={words}>{text}</html.span>
              ) : (
                text
              )}
            </html.div>
          )}
          <FocusRing visible={focused} />
        </>
      )}
    </PressTarget>
  )
}

const styles = css.create({
  box: {
    boxSizing: "border-box",
    position: "relative",
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    gap: sizes.playerButtonGap,
    padding: 0,
    borderWidth: "1px",
    borderStyle: "solid",
    cursor: "pointer",
    userSelect: "none",
    pointerEvents: "auto",
  },
  md: {
    height: sizes.playerButtonWordsHeight,
    gap: sizes.playerButtonWordsGap,
    paddingInlineStart: sizes.playerButtonWordsPaddingX,
    paddingInlineEnd: sizes.playerButtonWordsPaddingX,
  },
  label: {
    fontSize: sizes.playerButtonWordsFontSize,
    lineHeight: sizes.playerButtonWordsLineHeight,
  },
  words: { display: "flex", whiteSpace: "nowrap" },
  clear: {
    borderColor: tints.playerButtonBorder,
    backgroundColor: {
      default: "transparent",
      ":active": tints.playerButtonPressed,
    },
  },
  lit: {
    backgroundColor: {
      default: tints.playerButtonHover,
      ":active": tints.playerButtonPressed,
    },
  },
  backed: { backgroundColor: tints.playerButtonBacked },
  backedLit: { backgroundColor: tints.playerButtonBackedHover },
  plate: { borderColor: "transparent", backgroundColor: colors.foreground },
  plateLit: { backgroundColor: tints.playerButtonSolidHover },
  onPlate: { color: colors.background },
  bright: { color: colors.foreground },
  soft: { color: tints.playerButtonLabel },
  disabled: { opacity: sizes.buttonDisabledOpacity, pointerEvents: "none" },
})
