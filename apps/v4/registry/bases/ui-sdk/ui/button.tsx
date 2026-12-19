import * as React from "react"
import { Button as ButtonPrimitive } from "@ui-sdk/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "cn-button vega-press group/button inline-flex shrink-0 items-center justify-center whitespace-nowrap outline-none select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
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
        labels: readonly string[]
        icon?: React.ReactNode
      }
    | {
        layout: "status"
        value: React.ReactNode
        icon: React.ReactNode
        /** Supply null when the second line is temporarily empty to retain the wider slot. */
        detail?: React.ReactNode
      }
  children?: React.ReactNode
}

/** Buttons, styled links and placeholders reserve the same space before hydration. */
function buttonContent({ labelSet, children, size }: ButtonContentProps) {
  if (!labelSet) return children
  // Progress text has no finite label set. The icon can grow into a meter
  // and the text can wrap without moving a neighbouring action.
  if ("layout" in labelSet) {
    return (
      <>
        <span
          data-action-label="status"
          data-icon="inline-start"
          className={cn(
            "inline-flex shrink-0 items-center justify-center gap-[inherit]",
            labelSet.detail === undefined ? "w-37" : "w-48"
          )}
        >
          <span className="inline-grid size-7 shrink-0 place-items-center">
            {labelSet.icon}
          </span>
          {labelSet.detail == null ? (
            <span className="line-clamp-2 min-w-0 text-sm leading-4 text-balance whitespace-normal tabular-nums">
              {labelSet.value}
            </span>
          ) : (
            <span className="inline-grid min-w-0 justify-items-center text-xs leading-4 tabular-nums">
              <span>{labelSet.value}</span>
              <span className="font-medium opacity-75">{labelSet.detail}</span>
            </span>
          )}
        </span>
        {children}
      </>
    )
  }
  const { value, labels, icon } = labelSet
  const iconSize =
    size === "xs" || size === "icon-xs"
      ? "size-3"
      : "size-[var(--button-label-icon-size,1rem)]"
  const choices = new Set(labels)
  if (typeof value === "string") choices.add(value)
  return (
    <>
      <span
        data-action-label=""
        data-icon={icon ? "inline-start" : undefined}
        className="inline-flex items-center justify-center gap-[inherit]"
      >
        {icon && (
          <span className={cn("inline-grid place-items-center", iconSize)}>
            {icon}
          </span>
        )}
        <span className="inline-grid justify-items-center">
          {typeof value !== "string" && (
            <span className="col-start-1 row-start-1">{value}</span>
          )}
          {Array.from(choices, (label) => (
            <span
              key={label}
              data-label={label === value ? undefined : label}
              aria-hidden={label !== value || undefined}
              className="vega-action-text col-start-1 row-start-1 aria-hidden:opacity-0 aria-hidden:after:content-[attr(data-label)]"
            >
              {label === value ? label : null}
            </span>
          ))}
        </span>
      </span>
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
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {typeof children === "function"
        ? (state) =>
            buttonContent({ labelSet, children: children(state), size })
        : buttonContent({ labelSet, children, size })}
    </ButtonPrimitive>
  )
}

export { Button, buttonContent, buttonVariants }
