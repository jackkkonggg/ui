import * as React from "react"
import {
  mergeProps,
  renderElement,
  type RenderProp,
} from "@ui-sdk/react/primitive"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

import { Separator } from "@/registry/bases/ui-sdk/ui/separator"

const buttonGroupVariants = cva(
  "cn-button-group flex w-fit items-stretch *:focus-visible:relative *:focus-visible:z-10 [&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit [&>input]:flex-1",
  {
    variants: {
      orientation: {
        horizontal:
          "cn-button-group-orientation-horizontal cn-button-group-orientation-horizontal-ui-sdk [&>[data-button-variant=outline]+[data-button-variant=outline]]:-ms-px [&>[data-button-variant=outline]+[data-button-variant=outline]]:border-s! [&>[data-button-variant=outline]:has(+[data-button-variant=outline]):not(:is(:hover,:focus-visible,:active,[aria-expanded=true]))]:border-e-transparent! [&>[data-button-variant=outline]:is(:hover,:focus-visible,:active,[aria-expanded=true])+[data-button-variant=outline]]:border-s-transparent! [&>[data-slot]:not([popover])]:rounded-e-none [&>[data-slot]~[data-slot]:not([popover])]:rounded-s-none [&>[data-slot]~[data-slot]:not([popover])]:border-s-0",
        vertical:
          "cn-button-group-orientation-vertical cn-button-group-orientation-vertical-ui-sdk flex-col [&>[data-button-variant=outline]+[data-button-variant=outline]]:-mt-px [&>[data-button-variant=outline]+[data-button-variant=outline]]:border-t! [&>[data-button-variant=outline]:has(+[data-button-variant=outline]):not(:is(:hover,:focus-visible,:active,[aria-expanded=true]))]:border-b-transparent! [&>[data-button-variant=outline]:is(:hover,:focus-visible,:active,[aria-expanded=true])+[data-button-variant=outline]]:border-t-transparent! [&>[data-slot]:not([popover])]:rounded-b-none [&>[data-slot]~[data-slot]:not([popover])]:rounded-t-none [&>[data-slot]~[data-slot]:not([popover])]:border-t-0",
      },
    },
    defaultVariants: {
      orientation: "horizontal",
    },
  }
)

function ActionGroup({
  gap = 8,
  wrap = false,
  className,
  style,
  ...props
}: React.ComponentProps<"div"> & { gap?: number; wrap?: boolean }) {
  return (
    <div
      role="group"
      data-slot="action-group"
      className={cn("flex items-center", wrap && "flex-wrap", className)}
      style={{ gap, ...style }}
      {...props}
    />
  )
}

function ButtonGroup({
  className,
  orientation,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof buttonGroupVariants>) {
  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation ?? "horizontal"}
      className={cn(buttonGroupVariants({ orientation }), className)}
      {...props}
    />
  )
}

/**
 * The menu and tooltip may wrap a control, so the joined edges belong to the two slots.
 * The pair moves as one: `vega-motion-controls.css` scales the group and holds its halves still.
 */
function SplitButton({
  children,
  trigger,
  className,
  ...props
}: React.ComponentProps<"span"> & {
  children: React.ReactNode
  trigger?: React.ReactNode
}) {
  const joined = trigger != null && typeof trigger !== "boolean"
  return (
    <span
      data-slot="split-button"
      className={cn("inline-flex shrink-0 items-center", className)}
      {...props}
    >
      <span
        data-slot="split-button-action"
        className={cn(
          "relative inline-flex hover:z-10 has-focus-visible:z-20",
          joined &&
            "[&_:is(button,a,[data-slot=skeleton])]:origin-right [&_:is(button,a,[data-slot=skeleton])]:rounded-e-none! rtl:[&_:is(button,a,[data-slot=skeleton])]:origin-left [&:is(:hover,:has(:focus-visible))+[data-slot=split-button-trigger]_[data-button-variant=outline]]:border-s-transparent! [&:not(:hover,:has(:focus-visible))_[data-button-variant=outline]]:border-e-transparent!"
        )}
      >
        {children}
      </span>
      {joined && (
        <span
          data-slot="split-button-trigger"
          className={cn(
            "relative inline-flex hover:z-10 has-focus-visible:z-20 has-aria-expanded:z-10 [&_:is(button,a,[data-slot=skeleton])]:origin-left [&_:is(button,a,[data-slot=skeleton])]:rounded-s-none! rtl:[&_:is(button,a,[data-slot=skeleton])]:origin-right",
            // An open popup renders in this slot, and its own buttons say nothing about the seam.
            "has-[[data-button-variant=outline]:not([data-slot=split-button-trigger]_[popover]_*)]:-ms-px",
            "after:pointer-events-none after:absolute after:inset-y-0 after:start-0 after:w-px has-[[data-button-variant=default]:not([data-slot=split-button-trigger]_[popover]_*)]:after:bg-primary-foreground/25 has-[[data-button-variant=destructive]:not([data-slot=split-button-trigger]_[popover]_*)]:after:bg-destructive/25 has-[[data-button-variant=secondary]:not([data-slot=split-button-trigger]_[popover]_*)]:after:bg-foreground/25"
          )}
        >
          {trigger}
        </span>
      )}
    </span>
  )
}

function ButtonGroupText({
  className,
  render,
  ...props
}: React.ComponentProps<"div"> & { render?: RenderProp }) {
  return renderElement(
    "div",
    mergeProps(
      { "data-slot": "button-group-text" },
      {
        className: cn(
          "cn-button-group-text flex items-center [&_svg]:pointer-events-none",
          className
        ),
      },
      props
    ),
    render
  )
}

function ButtonGroupSeparator({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="button-group-separator"
      orientation={orientation}
      className={cn(
        "cn-button-group-separator relative self-stretch data-horizontal:mx-px data-horizontal:w-auto data-vertical:my-px data-vertical:h-auto",
        className
      )}
      {...props}
    />
  )
}

export {
  ActionGroup,
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
  SplitButton,
  buttonGroupVariants,
}
