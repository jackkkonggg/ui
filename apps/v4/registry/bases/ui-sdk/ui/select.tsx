"use client"

import * as React from "react"
import { CheckIcon } from "@phosphor-icons/react/ssr"
import * as SelectPrimitive from "@ui-sdk/react/select"
import { cn } from "cn"

import { AnimatedContent } from "@/registry/bases/ui-sdk/ui/animated-size"
import { MorphIcon } from "@/registry/bases/ui-sdk/ui/morph-icon"

const Select = SelectPrimitive.Select

function SelectGroup({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.SelectGroup>) {
  return (
    <SelectPrimitive.SelectGroup
      className={cn("cn-select-group", className)}
      {...props}
    />
  )
}

function SelectValue({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.SelectValue>) {
  return (
    <SelectPrimitive.SelectValue
      className={cn("cn-select-value block min-w-0 truncate", className)}
      {...props}
    />
  )
}

function SelectTrigger({
  className,
  layout = typeof className === "string" &&
  className.split(/\s+/).includes("w-full")
    ? "fill"
    : "fit",
  size = "default",
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof SelectPrimitive.SelectTrigger>,
  "children"
> & {
  children?: React.ReactNode
  layout?: "fit" | "fill"
  size?: "sm" | "default"
}) {
  return (
    <SelectPrimitive.SelectTrigger
      data-size={size}
      className={cn(
        "vega-press cn-select-trigger flex min-w-0 items-center justify-between whitespace-nowrap outline-none disabled:cursor-not-allowed disabled:opacity-50 pointer-coarse:min-h-12 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        layout === "fill" ? "w-full" : "w-fit max-w-[min(100%,16rem)]",
        className
      )}
      {...props}
    >
      {({ open }) => (
        <>
          {layout === "fit" ? (
            <AnimatedContent
              className="justify-start"
              contentClassName="max-w-[calc(16rem-3rem-2px)]"
            >
              {children}
            </AnimatedContent>
          ) : (
            children
          )}
          <MorphIcon
            name="chevron"
            active={open}
            className="cn-select-trigger-icon pointer-events-none"
          />
        </>
      )}
    </SelectPrimitive.SelectTrigger>
  )
}

function SelectContent({
  className,
  side = "bottom",
  sideOffset = 4,
  align = "start",
  alignOffset = 0,
  alignItemWithTrigger = false,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.SelectContent>) {
  return (
    <SelectPrimitive.SelectContent
      data-vega-motion="popup"
      side={side}
      sideOffset={sideOffset}
      align={align}
      alignOffset={alignOffset}
      alignItemWithTrigger={alignItemWithTrigger}
      data-align-trigger={alignItemWithTrigger}
      className={cn(
        "vega-option-panel cn-select-content cn-menu-target cn-menu-translucent relative max-h-(--available-height) w-(--anchor-width) origin-(--transform-origin) overflow-x-hidden overflow-y-auto data-[align-trigger=true]:animate-none",
        className
      )}
      {...props}
    />
  )
}

function SelectLabel({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.SelectGroupLabel>) {
  return (
    <SelectPrimitive.SelectGroupLabel
      className={cn("cn-select-label", className)}
      {...props}
    />
  )
}

function SelectItem({
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof SelectPrimitive.SelectItem>, "children"> & {
  children?: React.ReactNode
}) {
  return (
    <SelectPrimitive.SelectItem
      className={cn(
        "cn-select-item relative flex w-full items-center border-s-2 border-transparent outline-hidden select-none aria-selected:border-foreground aria-selected:bg-foreground/6 data-highlighted:not-aria-selected:bg-foreground/4 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        className
      )}
      {...props}
    >
      <SelectPrimitive.SelectItemText className="cn-select-item-text min-w-0 wrap-anywhere whitespace-normal">
        {typeof children === "string" ? children : () => children}
      </SelectPrimitive.SelectItemText>
      <SelectPrimitive.SelectItemIndicator className="cn-select-item-indicator">
        <CheckIcon className="cn-select-item-indicator-icon pointer-events-none" />
      </SelectPrimitive.SelectItemIndicator>
    </SelectPrimitive.SelectItem>
  )
}

function SelectSeparator({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.SelectSeparator>) {
  return (
    <SelectPrimitive.SelectSeparator
      className={cn("cn-select-separator pointer-events-none", className)}
      {...props}
    />
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
