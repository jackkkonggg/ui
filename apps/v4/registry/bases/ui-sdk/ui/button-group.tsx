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
          "cn-button-group-orientation-horizontal cn-button-group-orientation-horizontal-ui-sdk [&>[data-slot]:not([popover])]:rounded-r-none [&>[data-slot]~[data-slot]:not([popover])]:rounded-l-none [&>[data-slot]~[data-slot]:not([popover])]:border-l-0",
        vertical:
          "cn-button-group-orientation-vertical cn-button-group-orientation-vertical-ui-sdk flex-col [&>[data-slot]:not([popover])]:rounded-b-none [&>[data-slot]~[data-slot]:not([popover])]:rounded-t-none [&>[data-slot]~[data-slot]:not([popover])]:border-t-0",
      },
    },
    defaultVariants: {
      orientation: "horizontal",
    },
  }
)

function ButtonGroup({
  className,
  orientation,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof buttonGroupVariants>) {
  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation}
      className={cn(buttonGroupVariants({ orientation }), className)}
      {...props}
    />
  )
}

/** The menu and tooltip may wrap a control, so the joined edges belong to the two slots. */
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
            "[&_:is(button,a,[data-slot=skeleton])]:origin-right [&_:is(button,a,[data-slot=skeleton])]:rounded-e-none! rtl:[&_:is(button,a,[data-slot=skeleton])]:origin-left"
        )}
      >
        {children}
      </span>
      {joined && (
        <span
          data-slot="split-button-trigger"
          className="relative -ms-px inline-flex hover:z-10 has-focus-visible:z-20 [&_:is(button,a,[data-slot=skeleton])]:origin-left [&_:is(button,a,[data-slot=skeleton])]:rounded-s-none! [&_:is(button,a,[data-slot=skeleton])]:border-s-transparent rtl:[&_:is(button,a,[data-slot=skeleton])]:origin-right"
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
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
  SplitButton,
  buttonGroupVariants,
}
