"use client"

import * as React from "react"
import { cn } from "cn"

import { Button } from "@/styles/ui-sdk-vega/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/styles/ui-sdk-vega/ui/dropdown-menu"

function PickerTrigger({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuTrigger>) {
  return (
    <DropdownMenuTrigger
      render={<Button variant="outline" />}
      className={cn(
        "relative h-auto w-36 justify-start p-3 md:w-full md:px-2.5 md:py-2",
        className
      )}
      {...props}
    />
  )
}

function PickerContent({
  className,
  sideOffset = 20,
  ...props
}: React.ComponentProps<typeof DropdownMenuContent>) {
  return (
    <DropdownMenuContent
      sideOffset={sideOffset}
      className={cn("z-50 w-[min(18rem,calc(100vw-2rem))] md:w-52", className)}
      {...props}
    />
  )
}

const PreviewContext = React.createContext<
  ((value: string) => void) | undefined
>(undefined)

function PickerRadioGroup({
  onItemPreview,
  ...props
}: React.ComponentProps<typeof DropdownMenuRadioGroup> & {
  onItemPreview?: (value: string) => void
}) {
  return (
    <PreviewContext.Provider value={onItemPreview}>
      <DropdownMenuRadioGroup {...props} />
    </PreviewContext.Provider>
  )
}

function PickerRadioItem({
  value,
  ...props
}: React.ComponentProps<typeof DropdownMenuRadioItem>) {
  const preview = React.useContext(PreviewContext)
  return (
    <DropdownMenuRadioItem
      value={value}
      closeOnSelect
      onMouseMove={() => preview?.(value)}
      onFocus={() => preview?.(value)}
      {...props}
    />
  )
}

export {
  DropdownMenu as Picker,
  DropdownMenuGroup as PickerGroup,
  DropdownMenuItem as PickerItem,
  DropdownMenuLabel as PickerLabel,
  DropdownMenuSeparator as PickerSeparator,
  DropdownMenuShortcut as PickerShortcut,
  PickerContent,
  PickerRadioGroup,
  PickerRadioItem,
  PickerTrigger,
}
