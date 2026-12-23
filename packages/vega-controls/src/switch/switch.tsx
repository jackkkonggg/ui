"use client"

import { Switch as SwitchPrimitive } from "@ui-sdk/react/switch"
import { css, html } from "react-strict-dom"

import { sizes } from "../values.css"
import { resolveStyles } from "../web-classes"
import { SwitchFace } from "./switch-face"
import type { SwitchProps } from "./switch.types"

export { SwitchSkeleton } from "./switch-face"
export type { SwitchProps }

/** Web: the SDK's switch, a button that Space and Return press, around the shared face. */
export function Switch({ checked, onToggle, label, disabled }: SwitchProps) {
  return (
    <SwitchPrimitive
      aria-label={label}
      checked={checked}
      disabled={disabled}
      onCheckedChange={onToggle}
      {...resolveStyles([styles.host])}
    >
      <html.span style={styles.reach} />
      <SwitchFace checked={checked} disabled={disabled} />
    </SwitchPrimitive>
  )
}

const OUT = `-${sizes.toggleReach}`
const styles = css.create({
  host: {
    position: "relative",
    display: "inline-flex",
    flexShrink: 0,
    outlineStyle: "none",
  },
  /** The pointer's room around it. */
  reach: { position: "absolute", top: OUT, right: OUT, bottom: OUT, left: OUT },
})
