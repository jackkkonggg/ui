"use client"

import type { ComponentProps } from "react"
import { css, html } from "react-strict-dom"

import { useFocusRing } from "./use-focus-ring"

type ButtonProps = ComponentProps<typeof html.button>
type FocusHandler = NonNullable<ButtonProps["onFocus"]>
type FocusEvent = Parameters<
  Extract<FocusHandler, (...args: never) => unknown>
>[0]

/** A plain button of the app's own look (a row, a tile, a cell) with the keyboard's ring round it. */
export function RingButton({
  children,
  style,
  onFocus,
  onBlur,
  ...button
}: ButtonProps) {
  const { ring, handlers } = useFocusRing()
  return (
    <html.button
      type="button"
      {...button}
      onFocus={(event: FocusEvent) => {
        handlers.onFocus?.()
        onFocus?.(event)
      }}
      onBlur={(event: FocusEvent) => {
        handlers.onBlur?.()
        onBlur?.(event)
      }}
      style={[styles.button, style]}
    >
      {children}
      {ring}
    </html.button>
  )
}

const styles = css.create({
  button: { position: "relative", outlineStyle: "none" },
})
