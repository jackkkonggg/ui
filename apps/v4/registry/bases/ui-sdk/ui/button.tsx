import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

import {
  AnimatedContent,
  AnimatedSize,
} from "@/registry/bases/ui-sdk/ui/animated-size"

const buttonVariants = cva(
  "cn-button vega-press group/button inline-flex shrink-0 items-center justify-center whitespace-nowrap outline-none select-none disabled:pointer-events-none disabled:opacity-50 pointer-coarse:min-h-12 pointer-coarse:min-w-12 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "cn-button-variant-default",
        outline: "cn-button-variant-outline",
        secondary: "cn-button-variant-secondary",
        ghost: "cn-button-variant-ghost",
        destructive: "cn-button-variant-destructive",
        link: "cn-button-variant-link vega-text-action",
      },
      size: {
        default: "cn-button-size-default",
        xs: "cn-button-size-xs",
        sm: "cn-button-size-sm",
        lg: "cn-button-size-lg",
        icon: "cn-button-size-icon",
        "icon-xs": "cn-button-size-icon-xs",
        "icon-sm": "cn-button-size-icon-sm",
        "icon-lg": "cn-button-size-icon-lg",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

type ButtonContentProps = Pick<VariantProps<typeof buttonVariants>, "size"> & {
  labelSet?:
    | {
        value: React.ReactNode
        icon?: React.ReactNode
      }
    | {
        layout: "status"
        value: React.ReactNode
        icon: React.ReactNode
        detail?: React.ReactNode
        maxWidth?: number
      }
  children?: React.ReactNode
}

function buttonContent({ labelSet, children, size }: ButtonContentProps) {
  if (!labelSet) {
    // Leave custom layouts and fixed icon buttons intact. Ordinary text and
    // text with an optional glyph share the same interruptible fit as labelSet.
    if (size?.startsWith("icon")) return children
    const text = (child: React.ReactNode) =>
      typeof child === "string" || typeof child === "number"
    return text(children) ||
      (Array.isArray(children) && children.some(text)) ? (
      <AnimatedContent>{children}</AnimatedContent>
    ) : (
      children
    )
  }
  const { value, icon } = labelSet
  const status = "layout" in labelSet
  const detail = status ? labelSet.detail : undefined
  const iconSize = status
    ? "size-auto"
    : size === "xs" || size === "icon-xs"
      ? "size-3"
      : size === "lg"
        ? "size-[var(--button-label-icon-size,1.25rem)]"
        : "size-[var(--button-label-icon-size,1rem)]"
  return (
    <>
      <AnimatedContent
        data-icon={icon ? "inline-start" : undefined}
        data-action-label={status ? "status" : ""}
        contentMaxWidth={
          status
            ? (labelSet.maxWidth ?? (detail == null ? 148 : 192))
            : undefined
        }
      >
        {icon && (
          <span
            className={cn("inline-grid shrink-0 place-items-center", iconSize)}
          >
            {icon}
          </span>
        )}
        {detail != null ? (
          <span className="inline-grid min-w-0 grid-cols-[minmax(0,auto)] justify-items-center text-xs leading-4 tabular-nums">
            <span className="max-w-full truncate">{value}</span>
            <span className="max-w-full truncate font-medium opacity-75">
              {detail}
            </span>
          </span>
        ) : (
          <span
            className={cn(
              "vega-action-text",
              status &&
                "line-clamp-2 min-w-0 text-sm leading-4 text-balance whitespace-normal tabular-nums"
            )}
          >
            {value}
          </span>
        )}
      </AnimatedContent>
      {children}
    </>
  )
}

function Button({
  className,
  variant = "default",
  size = "default",
  labelSet,
  children,
  ...props
}: React.ComponentProps<typeof ButtonPrimitive> &
  VariantProps<typeof buttonVariants> &
  Pick<ButtonContentProps, "labelSet">) {
  return (
    <ButtonPrimitive
      data-button-variant={variant}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {typeof children === "function"
        ? (state) =>
            buttonContent({ labelSet, children: children(state), size })
        : buttonContent({ labelSet, children, size })}
    </ButtonPrimitive>
  )
}

function ProgressButton({
  progress,
  className,
  style,
  ...props
}: React.ComponentProps<typeof Button> & { progress: number }) {
  const fraction = Number.isFinite(progress)
    ? Math.min(1, Math.max(0, progress))
    : 0
  return (
    <Button
      {...props}
      className={cn(
        "vega-progress-button relative after:pointer-events-none after:absolute after:inset-s-0 after:bottom-0 after:h-0.5 after:w-(--vega-progress) after:bg-current",
        className
      )}
      style={
        {
          ...style,
          "--vega-progress": fraction * 100 + "%",
        } as React.CSSProperties
      }
    />
  )
}

export {
  AnimatedContent,
  AnimatedSize,
  Button,
  ProgressButton,
  buttonContent,
  buttonVariants,
}
