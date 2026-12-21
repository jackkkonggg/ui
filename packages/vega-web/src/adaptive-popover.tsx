"use client"

import { useState, type ReactElement, type ReactNode } from "react"

import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "./popover.js"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "./sheet.js"

export function AdaptivePopover({
  compact,
  trigger,
  title,
  children,
  open,
  onOpenChange,
}: {
  compact: boolean
  trigger: ReactElement
  title: ReactNode
  children: ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const [localOpen, setLocalOpen] = useState(false)
  const state = {
    open: open ?? localOpen,
    onOpenChange(next: boolean) {
      if (open === undefined) setLocalOpen(next)
      onOpenChange?.(next)
    },
  }
  if (compact) {
    return (
      <Sheet {...state}>
        <SheetTrigger render={trigger} />
        <SheetContent side="bottom" className="max-h-[90dvh] overflow-auto p-4">
          <SheetTitle>{title}</SheetTitle>
          {children}
        </SheetContent>
      </Sheet>
    )
  }
  return (
    <Popover {...state}>
      <PopoverTrigger render={trigger} />
      <PopoverContent>
        <PopoverTitle>{title}</PopoverTitle>
        {children}
      </PopoverContent>
    </Popover>
  )
}
