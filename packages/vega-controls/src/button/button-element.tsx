"use client"

import type { ComponentProps, ReactNode } from "react"
import { Button as RegistryButton } from "@jackkkonggg/vega-web/button"
import { buttonVariants } from "@jackkkonggg/vega-web/button-layout"
import { Skeleton } from "@jackkkonggg/vega-web/skeleton"
import { twMerge } from "tailwind-merge"

import type { ButtonStyleProps } from "./button.types"

const variants = {
  primary: "default",
  secondary: "secondary",
  ghost: "ghost",
  danger: "destructive",
  overlay: "outline",
  quiet: "link",
} as const
const sizes = { sm: "sm", md: "default", lg: "lg" } as const
const iconSizes = { sm: "icon-sm", md: "icon", lg: "icon-lg" } as const

type Look = Pick<ButtonStyleProps, "variant" | "size" | "icon" | "grow">

/** The recipe (`button.css`) by name, over the registry button's own classes. */
function recipe({ variant = "secondary", size = "md", icon, grow }: Look) {
  return [
    `vega-button vega-button-${size} vega-button-${variant} relative overflow-hidden aria-disabled:pointer-events-none`,
    icon && "vega-button-icon",
    grow === false && "vega-text-action",
    variant === "ghost" &&
      "aria-current:text-foreground aria-pressed:bg-accent aria-pressed:text-foreground",
  ]
    .filter(Boolean)
    .join(" ")
}

/** A button's classes, for an element that is not a `button`: a link. */
export function buttonStyles(look: Look = {}) {
  const { variant = "secondary", size = "md", icon } = look
  return twMerge(
    buttonVariants({
      variant: variants[variant],
      size: (icon ? iconSizes : sizes)[size],
    }),
    recipe(look)
  )
}

export type ButtonElementProps = Omit<
  ComponentProps<typeof RegistryButton>,
  "children" | "variant" | "size" | "className"
> &
  Look & {
    /** Placement only: width, margins, alignment. */
    className?: string
    children?: ReactNode
    /**
     * The id the control and its pending bone share: the bone writes it as `data-skeleton-for`, the control as
     * `data-skeleton-of`, so a page's reveal hands the one over to the other.
     */
    pair?: string
    /**
     * The button is waiting on what it does: it draws its own bone instead, the button's box from the same size
     * recipe with its content drawn invisibly, so the bone is the button's width. It keeps `role`, `aria-hidden` and
     * `data-*`. `data-reveal-pane` tells the page's reveal that it stands in for the control.
     */
    pending?: boolean
  }

/** Web: the `button` element itself, for a page that needs its events, `ref` or attributes. */
export function ButtonElement({
  className,
  variant = "secondary",
  size = "md",
  icon,
  grow,
  children,
  type = "button",
  pending,
  pair,
  ref,
  ...props
}: ButtonElementProps) {
  if (pending)
    return (
      <Skeleton
        {...dataAttributes(props)}
        data-reveal-pane="fallback"
        role={props.role}
        aria-hidden={props.role ? undefined : true}
        data-skeleton-for={pair}
        className={twMerge(
          buttonStyles({ variant: "ghost", size, icon }),
          "pointer-events-none bg-clip-border text-transparent",
          className
        )}
      >
        {children}
      </Skeleton>
    )
  return (
    <RegistryButton
      ref={ref}
      variant={variants[variant]}
      size={(icon ? iconSizes : sizes)[size]}
      data-slot="button"
      data-skeleton-of={pair}
      type={type}
      className={twMerge(recipe({ variant, size, icon, grow }), className)}
      {...props}
    >
      {children}
    </RegistryButton>
  )
}

/** The `data-*` attributes among a button's props, which its bone keeps. */
function dataAttributes(props: object) {
  return Object.fromEntries(
    Object.entries(props).filter(([name]) => name.startsWith("data-"))
  )
}
