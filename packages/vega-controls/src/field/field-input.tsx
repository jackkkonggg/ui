"use client"

import type { ComponentProps } from "react"
import { Input as InputPrimitive } from "@ui-sdk/react/input"
import { css } from "react-strict-dom"

import { colors, text } from "../values.css"
import { resolveStyles } from "../web-classes"

/** Web: the `input` itself with no box, for a form that needs its name, `ref` or events. Put it in a `FieldBox`. */
export function FieldInput(
  props: Omit<ComponentProps<typeof InputPrimitive>, "className" | "style">
) {
  return <InputPrimitive {...resolveStyles([styles.input])} {...props} />
}

const styles = css.create({
  input: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: "0%",
    alignSelf: "stretch",
    minWidth: 0,
    padding: 0,
    borderWidth: 0,
    outlineStyle: "none",
    backgroundColor: "transparent",
    color: colors.foreground,
    fontFamily: text.sans,
    fontWeight: text.bodySmWeight,
    fontSize: text.bodySmSize,
    lineHeight: text.bodySmLineHeight,
    letterSpacing: text.bodySmTracking,
    textOverflow: "ellipsis",
    appearance: "textfield",
    "::placeholder": { color: colors.mutedForeground, opacity: 1 },
    // The box's own button clears a search, and a number is typed.
    "::-webkit-search-cancel-button": { display: "none" },
    "::-webkit-inner-spin-button": { display: "none" },
    "::-webkit-outer-spin-button": { display: "none" },
  },
})
