"use client"

import type { ReactNode } from "react"
import { css, html } from "react-strict-dom"

import { useControlsHost } from "../host"
import { IconContext } from "../icon-context"
import { checkbox as recipe } from "../recipes"
import { useFocusRing } from "../use-focus-ring"
import { colors, sizes, tints } from "../values.css"

/** The square alone, for a card or row that is itself what a press picks. It stays legible over artwork. */
export function CheckboxMark({
  checked,
  children,
}: {
  checked: boolean
  /** The keyboard's ring, from the checkbox around it. */
  children?: ReactNode
}) {
  const { icons } = useControlsHost()
  return (
    // A block: on React Native a span is text, which would set the tick as a character of it.
    <html.div
      aria-hidden
      style={[styles.mark, checked ? styles.checked : styles.empty]}
    >
      {checked && (
        <IconContext value={{ size: recipe.glyph, color: colors.background }}>
          {icons.chosen}
        </IconContext>
      )}
      {children}
    </html.div>
  )
}

/** Picked or not, on its own in a row. */
export function Checkbox({
  checked,
  onToggle,
  label,
  disabled,
  cell = false,
  testId,
}: {
  checked: boolean
  onToggle: () => void
  /** Its accessible name. */
  label: string
  disabled?: boolean
  /** Takes a touch-sized square in the middle of which the mark sits. */
  cell?: boolean
  testId?: string
}) {
  const { ring, handlers } = useFocusRing()
  return (
    <html.button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      data-testid={testId}
      onClick={onToggle}
      {...handlers}
      style={[styles.button, cell && styles.cell, disabled && styles.disabled]}
    >
      <CheckboxMark checked={checked}>{ring}</CheckboxMark>
    </html.button>
  )
}

const styles = css.create({
  mark: {
    position: "relative",
    boxSizing: "border-box",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    width: sizes.checkboxSize,
    height: sizes.checkboxSize,
    borderWidth: sizes.checkboxBorderWidth,
    borderStyle: "solid",
  },
  empty: {
    borderColor: tints.checkboxEdge,
    backgroundColor: colors.background,
  },
  checked: {
    borderColor: colors.foreground,
    backgroundColor: colors.foreground,
  },
  button: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    padding: 0,
    borderWidth: 0,
    backgroundColor: "transparent",
    outlineStyle: "none",
    cursor: "pointer",
  },
  cell: { width: sizes.checkboxCell, height: sizes.checkboxCell },
  disabled: { opacity: sizes.checkboxDisabledOpacity, cursor: "default" },
})
