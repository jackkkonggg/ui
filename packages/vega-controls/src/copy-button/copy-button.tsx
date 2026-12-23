"use client"

import { useRef, useState, type ReactNode } from "react"
import { css, html } from "react-strict-dom"

import { Button } from "../button/button"
import type { ButtonSize, ButtonVariant } from "../button/button.types"
import { useAfter } from "../framework/use-after"
import { useControlsHost } from "../host"
import { layers } from "../layers"
import { copyButton as recipe } from "../recipes"
import { sizes } from "../values.css"

type Copy = () => void | Promise<unknown>

/**
 * A copy and the moment its tick stands, for an action that also copies: hand `feedback` to the button beside it. A
 * later copy replaces one still under way, and one that fails shows no tick.
 */
export function useCopyFeedback(onError?: (error: unknown) => void) {
  const [state, setState] = useState<"idle" | "pending" | "copied">("idle")
  const attempt = useRef(0)
  useAfter(state === "copied", recipe.doneDuration * 1000, () =>
    setState("idle")
  )
  return {
    copied: state === "copied",
    pending: state === "pending",
    async copy(run: Copy) {
      const current = ++attempt.current
      setState("pending")
      try {
        await run()
        if (current === attempt.current) setState("copied")
      } catch (error) {
        if (current !== attempt.current) return
        setState("idle")
        onError?.(error)
      }
    },
  }
}

/** Copies something, and shows a tick for a moment once it has. `children` are its words; without them it is an icon. */
export function CopyButton({
  onCopy,
  onError,
  label = "Copy",
  icon,
  variant,
  size = "sm",
  disabled,
  feedback,
  testId,
  children,
}: {
  onCopy: Copy
  onError?: (error: unknown) => void
  /** Names an icon alone. */
  label?: string
  /** In place of the copy sign: a link. */
  icon?: ReactNode
  variant?: ButtonVariant
  size?: ButtonSize
  disabled?: boolean
  /** The page's own `useCopyFeedback`, where something else copies the same thing. */
  feedback?: ReturnType<typeof useCopyFeedback>
  testId?: string
  children?: string
}) {
  const { icons } = useControlsHost()
  const own = useCopyFeedback(onError)
  const { copied, copy } = feedback ?? own
  const sign = (
    <html.div aria-hidden style={styles.sign}>
      <html.div style={[styles.glyph, copied && styles.gone]}>
        {icon ?? icons.copy}
      </html.div>
      <html.div style={[layers.fill, styles.glyph, !copied && styles.gone]}>
        {icons.check}
      </html.div>
    </html.div>
  )
  const words = children !== undefined
  return (
    <Button
      variant={variant}
      size={size}
      icon={!words}
      startIcon={words ? sign : undefined}
      label={words ? undefined : copied ? "Copied" : label}
      disabled={disabled}
      testId={testId}
      onPress={() => void copy(onCopy)}
    >
      {words ? children : sign}
    </Button>
  )
}

const styles = css.create({
  sign: { position: "relative", display: "flex", flexShrink: 0 },
  glyph: {
    display: "flex",
    opacity: 1,
    transitionProperty: "opacity",
    transitionDuration: sizes.fadeDuration,
    transitionTimingFunction: "linear",
  },
  gone: { opacity: 0 },
})
