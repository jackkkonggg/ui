"use client"

import { lazy, Suspense } from "react"
import { css, html } from "react-strict-dom"

import { sizes } from "../values.css"
import { TriggerContents, triggerFace } from "./select-face"
import type { SelectProps } from "./select.types"

export type * from "./select.types"

// Many pages draw a select in a closed panel or below the fold.
const SelectPopup = lazy(() => import("./select-popup"))

/** Web: the trigger's face holds its place until the control that opens the list arrives. */
export function Select(props: SelectProps) {
  const { compact, fullWidth, disabled } = props
  const face = [
    triggerFace.box,
    placement.trigger,
    compact && triggerFace.compact,
    fullWidth ? triggerFace.fills : placement.fits,
    disabled && triggerFace.disabled,
  ]
  return (
    <Suspense
      fallback={
        <html.span style={face}>
          <TriggerContents {...props} open={false} caret={false} />
        </html.span>
      }
    >
      <SelectPopup {...props} face={face} />
    </Suspense>
  )
}

const placement = css.create({
  trigger: { whiteSpace: "nowrap", outline: "none", textAlign: "start" },
  fits: {
    width: "fit-content",
    maxWidth: `min(100%, ${sizes.selectMaxWidth})`,
  },
})
