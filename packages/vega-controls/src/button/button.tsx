"use client"

import { Children, type ReactNode } from "react"
import {
  buttonContent,
  SplitButton as RegistrySplitButton,
} from "@jackkkonggg/vega-web/button-layout"
import { css, html } from "react-strict-dom"
import { twMerge } from "tailwind-merge"

import { useControlsHost } from "../host"
import { IconContext } from "../icon-context"
import { button as recipe } from "../recipes"
import { roles } from "../text"
import { sizes } from "../values.css"
import { ButtonElement, buttonStyles } from "./button-element"
import type {
  ButtonLinkProps,
  ButtonProps,
  ButtonSize,
  ButtonStyleProps,
  SplitButtonProps,
} from "./button.types"

export type * from "./button.types"

function Glyph({
  size = "md",
  children,
}: {
  size?: ButtonSize
  children: ReactNode
}) {
  return (
    <IconContext value={{ color: "currentColor", size: recipe[size].glyph }}>
      {children}
    </IconContext>
  )
}

function Face({ size, startIcon, endIcon, children }: ButtonStyleProps) {
  return (
    <Glyph size={size}>
      {startIcon && (
        <span style={inline} data-icon="inline-start">
          {startIcon}
        </span>
      )}
      {words(children)}
      {endIcon && (
        <span style={inline} data-icon="inline-end">
          {endIcon}
        </span>
      )}
    </Glyph>
  )
}
const inline = { display: "inline-flex", flexShrink: 0 }

/** Plain words in a box that can end in an ellipsis; anything else as given. */
const words = (children: ReactNode) =>
  Children.map(children, (child) =>
    typeof child === "string" || typeof child === "number" ? (
      <span className="vega-button-words">{child}</span>
    ) : (
      child
    )
  )

/** The registry animates the width of a single label, with its leading icon, as either changes. */
function content(props: ButtonProps) {
  const { size, labelLayout, startIcon, endIcon, icon: only, children } = props
  if (!labelLayout && (endIcon || only || Children.count(children) !== 1))
    return <Face {...props} />
  const icon = startIcon && <Glyph size={size}>{startIcon}</Glyph>
  const layout =
    labelLayout === "status" ? { layout: "status" as const } : labelLayout
  return buttonContent({
    labelSet: { ...layout, value: children, icon },
    size: size === "lg" ? "lg" : "default",
  })
}

const placed = (align: ButtonProps["align"], expanded?: boolean) =>
  twMerge(
    align === "start" && "justify-start",
    // Its panel hangs from an open one, so it keeps still.
    expanded && "vega-navigation"
  )

export function Button(props: ButtonProps) {
  const { variant, size, icon, grow, disabled, pending, pair, autoFocus } =
    props
  const { heroAction, trailingText, onFocusChange } = props
  return (
    <ButtonElement
      {...{ variant, size, icon, grow, disabled, pending, pair, autoFocus }}
      className={placed(props.align, props.expanded)}
      data-testid={props.testId}
      data-hero-action={heroAction}
      aria-label={props.label}
      aria-pressed={props.pressed}
      aria-current={props.current}
      aria-expanded={props.expanded}
      type={props.submit ? "submit" : "button"}
      onClick={props.onPress}
      onFocus={() => onFocusChange?.(true)}
      onBlur={() => onFocusChange?.(false)}
    >
      {content(props)}
      {trailingText && (
        <html.span
          data-hero-detail={heroAction ? "" : undefined}
          style={[roles.metadata, styles.trailing]}
        >
          {trailingText}
        </html.span>
      )}
    </ButtonElement>
  )
}

/** A button drawn as a link: a page address, opened by the host's router. */
export function ButtonLink(props: ButtonLinkProps) {
  const { Link } = useControlsHost()
  return (
    <Link
      href={props.href}
      className={twMerge(buttonStyles(props), placed(props.align))}
      aria-label={props.label}
      aria-current={props.current || undefined}
      data-hero-action={props.heroAction}
      data-testid={props.testId}
      onClick={props.onNavigate}
    >
      {content(props)}
    </Link>
  )
}

/** Each half answers alone: the registry moves it out from the seam and presses it in towards it. */
export function SplitButton({ pending = false, ...props }: SplitButtonProps) {
  return (
    <RegistrySplitButton
      {...props}
      {...(pending && { "data-reveal-pane": "fallback" })}
    />
  )
}

const styles = css.create({
  trailing: { opacity: sizes.buttonTrailingOpacity },
})
