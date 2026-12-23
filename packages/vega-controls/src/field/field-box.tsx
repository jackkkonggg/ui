import type { ReactNode } from "react"
import { css, html } from "react-strict-dom"

import { FocusRing } from "../focus-ring"
import { IconContext } from "../icon-context"
import { motion } from "../motion.css"
import { field as recipe } from "../recipes"
import { colors, media, sizes, tints } from "../values.css"

/**
 * The box a line of text is typed in: its edge, its fill and the keyboard's ring, which follow the field inside. What
 * leads or ends the line (a glyph, a clear button) stands in the box with it.
 */
export function FieldBox({
  size = "md",
  start,
  startAction,
  end,
  invalid = false,
  disabled = false,
  focused,
  children,
}: {
  /** `lg` where the field is what the page is for, beside a button as tall. */
  size?: "md" | "lg"
  /** A glyph that says what the field is for. */
  start?: ReactNode
  /** A small button in that place. */
  startAction?: ReactNode
  /** A small button, or a few quiet words. */
  end?: ReactNode
  invalid?: boolean
  /** The field inside takes no typing. */
  disabled?: boolean
  /** The field inside has the keyboard. Left out in a browser, which knows. */
  focused?: boolean
  /** The field itself, with no box of its own (`TextField`). */
  children: ReactNode
}) {
  return (
    <html.div
      data-field-box=""
      style={[
        styles.box,
        size === "lg" ? styles.lg : styles.md,
        focused && styles.focused,
        invalid && styles.invalid,
        disabled && styles.disabled,
      ]}
    >
      {start !== undefined && (
        <IconContext value={{ size: recipe.glyph, color: tints.fieldIcon }}>
          {start}
        </IconContext>
      )}
      {startAction !== undefined && (
        <html.div style={styles.startAction}>{startAction}</html.div>
      )}
      {children}
      {end !== undefined && <html.div style={styles.end}>{end}</html.div>}
      <FocusRing
        visible={invalid ? true : focused}
        tone={invalid ? "danger" : "normal"}
      />
    </html.div>
  )
}

const styles = css.create({
  box: {
    boxSizing: "border-box",
    position: "relative",
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: sizes.fieldGap,
    width: "100%",
    minWidth: 0,
    flexShrink: 1,
    paddingInlineStart: sizes.fieldPaddingX,
    paddingInlineEnd: sizes.fieldPaddingX,
    borderWidth: sizes.fieldBorderWidth,
    borderStyle: "solid",
    borderColor: {
      default: tints.fieldEdge,
      ":focus-within": colors.ring,
    },
    backgroundColor: {
      default: tints.fieldFill,
      ":focus-within": tints.fieldFocusFill,
    },
    color: colors.foreground,
    transitionProperty: "background-color",
    transitionDuration: motion.snapDuration,
    transitionTimingFunction: motion.easeOut,
  },
  md: {
    height: {
      default: sizes.fieldHeight,
      [media.coarse]: sizes.fieldTouchHeight,
    },
  },
  lg: { height: sizes.fieldTouchHeight },
  focused: { borderColor: colors.ring, backgroundColor: tints.fieldFocusFill },
  invalid: { borderColor: tints.fieldInvalidBorder },
  disabled: { opacity: sizes.fieldDisabledOpacity },
  startAction: {
    display: "flex",
    flexShrink: 0,
    marginInlineStart: `-${sizes.fieldEndInset}`,
    marginInlineEnd: `-${sizes.fieldStartActionGap}`,
  },
  /** A button at the end stands as far from the edge as above and below. */
  end: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    flexShrink: 0,
    marginInlineEnd: `-${sizes.fieldEndInset}`,
  },
})
