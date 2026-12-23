import { useState } from "react"
import { html } from "react-strict-dom"

import { useControlsHost } from "./host.native"
import { hoverHandlers } from "./hover"
import type { PressTargetProps } from "./press-target.types"

/** React Native: a focusable block that presses, or opens its address in the app's window. */
export function PressTarget({
  href,
  onPress,
  label,
  testId,
  disabled,
  expanded,
  pressed,
  marks,
  onHover,
  style,
  children,
}: PressTargetProps) {
  const { useLink } = useControlsHost()
  const link = useLink(href ?? "", onPress)
  const isLink = href !== undefined
  const [focused, setFocused] = useState(false)
  return (
    <html.button
      {...marks}
      type="button"
      role={isLink ? "link" : undefined}
      aria-label={label}
      aria-expanded={expanded}
      aria-pressed={pressed}
      data-testid={testId}
      disabled={disabled}
      onClick={isLink ? link.onPress : onPress}
      {...hoverHandlers((hovered) => {
        if (hovered && isLink) link.onIntent()
        onHover?.(hovered)
      })}
      onFocus={() => {
        if (isLink) link.onIntent()
        setFocused(true)
      }}
      onBlur={() => setFocused(false)}
      style={style}
    >
      {children({ focused })}
    </html.button>
  )
}
