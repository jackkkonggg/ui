"use client"

import * as React from "react"
import { XIcon } from "@phosphor-icons/react/ssr"
import * as SheetPrimitive from "@ui-sdk/react/dialog"
import { cn } from "cn"

import { overlayClasses } from "@/registry/bases/ui-sdk/lib/overlay-classes"
import { Button } from "@/registry/bases/ui-sdk/ui/button"

function Sheet({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Dialog>) {
  return <SheetPrimitive.Dialog {...props} />
}

function SheetTrigger({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.DialogTrigger>) {
  return <SheetPrimitive.DialogTrigger {...props} />
}

function SheetClose({
  ...props
}: React.ComponentProps<typeof SheetPrimitive.DialogClose>) {
  return <SheetPrimitive.DialogClose {...props} />
}

function SheetOverlay({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.DialogBackdrop>) {
  return (
    <SheetPrimitive.DialogBackdrop
      data-vega-motion="backdrop"
      className={(state) =>
        cn(
          "cn-sheet-overlay fixed inset-0 z-50",
          overlayClasses(state, className)
        )
      }
      {...props}
    />
  )
}

function SheetContent({
  className,
  children,
  side = "right",
  showCloseButton = true,
  ...props
}: Omit<
  React.ComponentProps<typeof SheetPrimitive.DialogContent>,
  "children"
> & {
  children?: React.ReactNode
} & {
  side?: "top" | "right" | "bottom" | "left"
  showCloseButton?: boolean
}) {
  return (
    <>
      <SheetOverlay />
      <SheetPrimitive.DialogContent
        data-vega-motion="sheet"
        data-side={side}
        className={(state) =>
          cn("cn-sheet-content", overlayClasses(state, className))
        }
        {...props}
      >
        {children}
        {showCloseButton && (
          <SheetPrimitive.DialogClose
            render={
              <Button
                variant="ghost"
                className="cn-sheet-close"
                size="icon-sm"
              />
            }
          >
            <XIcon />
            <span className="sr-only">Close</span>
          </SheetPrimitive.DialogClose>
        )}
      </SheetPrimitive.DialogContent>
    </>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("cn-sheet-header flex flex-col", className)}
      {...props}
    />
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("cn-sheet-footer mt-auto flex flex-col", className)}
      {...props}
    />
  )
}

function SheetTitle({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.DialogTitle>) {
  return (
    <SheetPrimitive.DialogTitle
      className={cn("cn-sheet-title cn-font-heading", className)}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.DialogDescription>) {
  return (
    <SheetPrimitive.DialogDescription
      className={cn("cn-sheet-description", className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}
