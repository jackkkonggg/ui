"use client"

import * as React from "react"
import { CheckIcon, XIcon } from "@phosphor-icons/react/ssr"
import * as ComboboxPrimitive from "@ui-sdk/react/combobox"
import { cn } from "cn"

import { allowTouchClick } from "@/registry/bases/ui-sdk/lib/touch-click"
import { Button } from "@/registry/bases/ui-sdk/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
} from "@/registry/bases/ui-sdk/ui/input-group"
import { MorphIcon } from "@/registry/bases/ui-sdk/ui/morph-icon"

const Combobox = ComboboxPrimitive.Combobox

function ComboboxValue({
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof ComboboxPrimitive.ComboboxValue>,
  "children"
> & {
  // oxlint-disable-next-line typescript/no-explicit-any -- The SDK supplies the item type through context.
  children?: React.ReactNode | ((value: any) => React.ReactNode)
}) {
  return (
    <ComboboxPrimitive.ComboboxValue {...props}>
      {typeof children === "function"
        ? (state) => children(state.value)
        : children}
    </ComboboxPrimitive.ComboboxValue>
  )
}

function ComboboxTrigger({
  className,
  onPointerDown,
  render,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof ComboboxPrimitive.ComboboxTrigger>,
  "children"
> & {
  children?: React.ReactNode
}) {
  return (
    <ComboboxPrimitive.ComboboxTrigger
      onPointerDown={onPointerDown}
      render={allowTouchClick("button", render, onPointerDown)}
      aria-label={children == null ? "Toggle options" : undefined}
      className={cn("vega-press cn-combobox-trigger", className)}
      {...props}
    >
      {({ open }) => (
        <>
          {children}
          <MorphIcon
            name="chevron"
            active={open}
            className="cn-combobox-trigger-icon pointer-events-none"
          />
        </>
      )}
    </ComboboxPrimitive.ComboboxTrigger>
  )
}

function ComboboxClear({
  className,
  onPointerDown,
  render,
  ...props
}: React.ComponentProps<typeof ComboboxPrimitive.ComboboxClear>) {
  return (
    <ComboboxPrimitive.ComboboxClear
      aria-label="Clear selection"
      onPointerDown={onPointerDown}
      render={allowTouchClick(
        "button",
        render ?? (
          <InputGroupButton
            size="icon-xs"
            variant="ghost"
            render={<button data-slot="combobox-clear" />}
          />
        ),
        onPointerDown
      )}
      className={cn("cn-combobox-clear", className)}
      {...props}
    >
      <XIcon className="cn-combobox-clear-icon pointer-events-none" />
    </ComboboxPrimitive.ComboboxClear>
  )
}

function ComboboxInput({
  className,
  children,
  disabled = false,
  showTrigger = true,
  showClear = false,
  ...props
}: React.ComponentProps<typeof ComboboxPrimitive.ComboboxInput> & {
  children?: React.ReactNode
  showTrigger?: boolean
  showClear?: boolean
}) {
  return (
    <InputGroup className={cn("cn-combobox-input w-auto", className)}>
      <ComboboxPrimitive.ComboboxInput
        disabled={disabled}
        render={
          <input
            data-slot="input-group-control"
            className="cn-input cn-input-group-input w-full min-w-0 flex-1 outline-none placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50"
          />
        }
        {...props}
      />
      <InputGroupAddon align="inline-end">
        {showTrigger && (
          <ComboboxTrigger
            aria-label="Toggle options"
            render={
              <InputGroupButton
                size="icon-xs"
                variant="ghost"
                render={<button data-slot="combobox-trigger" />}
              />
            }
            className="cn-combobox-trigger group-has-data-[slot=combobox-clear]/input-group:hidden data-pressed:bg-transparent"
            disabled={disabled}
          />
        )}
        {showClear && <ComboboxClear disabled={disabled} />}
      </InputGroupAddon>
      {children}
    </InputGroup>
  )
}

function ComboboxContent({
  className,
  onPointerDown,
  render,
  side = "bottom",
  sideOffset = 6,
  align = "start",
  alignOffset = 0,
  anchor,
  ...props
}: Omit<
  React.ComponentProps<typeof ComboboxPrimitive.ComboboxContent>,
  "anchor"
> & {
  anchor?:
    | React.ComponentProps<typeof ComboboxPrimitive.ComboboxContent>["anchor"]
    | React.RefObject<HTMLElement | null>
}) {
  return (
    <ComboboxPrimitive.ComboboxContent
      onPointerDown={onPointerDown}
      render={allowTouchClick("div", render, onPointerDown)}
      data-vega-motion="popup"
      side={side}
      sideOffset={sideOffset}
      align={align}
      alignOffset={alignOffset}
      anchor={
        typeof anchor === "object" && anchor !== null && "current" in anchor
          ? anchor.current
          : anchor
      }
      data-chips={!!anchor}
      className={cn(
        "vega-option-panel cn-combobox-content cn-menu-target cn-menu-translucent group/combobox-content relative flex max-h-[min(18rem,var(--available-height))] w-[calc(var(--anchor-width)+--spacing(7))] max-w-(--available-width) min-w-0 origin-(--transform-origin) flex-col data-[chips=true]:w-(--anchor-width)",
        className
      )}
      {...props}
    />
  )
}

function ComboboxList({
  className,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof ComboboxPrimitive.ComboboxList>,
  "children"
> & {
  // oxlint-disable-next-line typescript/no-explicit-any -- The SDK supplies the item type through context.
  children?: React.ReactNode | ((item: any, index: number) => React.ReactNode)
}) {
  return (
    <ComboboxPrimitive.ComboboxList
      className={cn(
        "cn-combobox-list min-h-0 overflow-y-auto overscroll-contain [--available-height:inherit]",
        className
      )}
      {...props}
    >
      {typeof children === "function"
        ? (state) => state.items.map((item, index) => children(item, index))
        : children}
    </ComboboxPrimitive.ComboboxList>
  )
}

function ComboboxItem({
  className,
  onPointerDown,
  render,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof ComboboxPrimitive.ComboboxItem>,
  "children"
> & {
  children?: React.ReactNode
}) {
  return (
    <ComboboxPrimitive.ComboboxItem
      onPointerDown={onPointerDown}
      render={allowTouchClick("div", render, onPointerDown)}
      className={cn(
        "cn-combobox-item relative flex w-full items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        className
      )}
      {...props}
    >
      {children}
      <ComboboxPrimitive.ComboboxItemIndicator
        keepMounted
        className="vega-choice-mark vega-option-check cn-combobox-item-indicator"
      >
        <CheckIcon className="cn-combobox-item-indicator-icon pointer-events-none" />
      </ComboboxPrimitive.ComboboxItemIndicator>
    </ComboboxPrimitive.ComboboxItem>
  )
}

function ComboboxGroup({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxPrimitive.ComboboxGroup>) {
  return (
    <ComboboxPrimitive.ComboboxGroup
      className={cn("cn-combobox-group", className)}
      {...props}
    />
  )
}

function ComboboxLabel({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxPrimitive.ComboboxGroupLabel>) {
  return (
    <ComboboxPrimitive.ComboboxGroupLabel
      className={cn("cn-combobox-label", className)}
      {...props}
    />
  )
}

function ComboboxEmpty({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxPrimitive.ComboboxEmpty>) {
  return (
    <ComboboxPrimitive.ComboboxEmpty
      className={cn("cn-combobox-empty", className)}
      {...props}
    />
  )
}

function ComboboxSeparator({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxPrimitive.ComboboxSeparator>) {
  return (
    <ComboboxPrimitive.ComboboxSeparator
      className={cn("cn-combobox-separator", className)}
      {...props}
    />
  )
}

function ComboboxChips({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxPrimitive.ComboboxChips>) {
  return (
    <ComboboxPrimitive.ComboboxChips
      className={cn("cn-combobox-chips", className)}
      {...props}
    />
  )
}

function ComboboxChip({
  className,
  children,
  showRemove = true,
  ...props
}: Omit<
  React.ComponentProps<typeof ComboboxPrimitive.ComboboxChip>,
  "children"
> & {
  children?: React.ReactNode
} & {
  showRemove?: boolean
}) {
  return (
    <ComboboxPrimitive.ComboboxChip
      className={cn(
        "cn-combobox-chip has-disabled:pointer-events-none has-disabled:cursor-not-allowed has-disabled:opacity-50 has-data-[slot=button]:pr-0",
        className
      )}
      {...props}
    >
      {children}
      {showRemove && (
        <ComboboxPrimitive.ComboboxChipRemove
          render={allowTouchClick(
            "button",
            <Button variant="ghost" size="icon-xs" />,
            undefined
          )}
          className="cn-combobox-chip-remove"
          aria-label="Remove"
        >
          <XIcon className="cn-combobox-chip-indicator-icon pointer-events-none" />
        </ComboboxPrimitive.ComboboxChipRemove>
      )}
    </ComboboxPrimitive.ComboboxChip>
  )
}

function ComboboxChipsInput({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxPrimitive.ComboboxInput>) {
  return (
    <ComboboxPrimitive.ComboboxInput
      className={cn(
        "cn-combobox-chip-input min-w-16 flex-1 outline-none",
        className
      )}
      {...props}
    />
  )
}

function useComboboxAnchor() {
  return React.useRef<HTMLDivElement | null>(null)
}

export {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxGroup,
  ComboboxLabel,
  ComboboxEmpty,
  ComboboxSeparator,
  ComboboxChips,
  ComboboxChip,
  ComboboxChipsInput,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
}
