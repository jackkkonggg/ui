"use client"

import { css, html } from "react-strict-dom"

import { useControlsHost } from "./host"
import { hoverHandlers } from "./hover"
import type { PressTargetProps } from "./press-target.types"
import { resolveStyles } from "./web-classes"

/** Web: a `button`, or the app's own anchor, with the browser's outline off. */
export function PressTarget({
  href,
  external = false,
  onPress,
  label,
  testId,
  disabled,
  expanded,
  pressed,
  popup,
  shortcuts,
  marks,
  onHover,
  style,
  children,
}: PressTargetProps) {
  const { Link } = useControlsHost()
  const hover = onHover && hoverHandlers(onHover)
  const content = children({ focused: undefined })
  if (href !== undefined) {
    const { className = "" } = resolveStyles([styles.bare, style])
    if (external)
      return (
        <a
          {...marks}
          href={href}
          target="_blank"
          rel="noreferrer"
          className={className}
          aria-label={label}
          data-testid={testId}
          {...hover}
        >
          {content}
        </a>
      )
    return (
      <Link
        {...marks}
        href={href}
        className={className}
        aria-label={label}
        data-testid={testId}
        onClick={onPress}
        {...hover}
      >
        {content}
      </Link>
    )
  }
  return (
    <html.button
      {...marks}
      type="button"
      aria-label={label}
      aria-expanded={expanded}
      aria-pressed={pressed}
      aria-haspopup={popup}
      aria-keyshortcuts={shortcuts}
      data-testid={testId}
      disabled={disabled}
      onClick={onPress}
      {...hover}
      style={[styles.bare, style]}
    >
      {content}
    </html.button>
  )
}

const styles = css.create({
  bare: { outlineStyle: "none", textDecorationLine: "none" },
})
