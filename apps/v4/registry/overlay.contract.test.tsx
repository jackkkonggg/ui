// @vitest-environment jsdom

import type * as React from "react"
import { act } from "react"
import type * as AlertDialogContract from "@jackkkonggg/vega-ui/alert-dialog"
import type { Conforms, Expect } from "@jackkkonggg/vega-ui/conformance"
import type * as DialogContract from "@jackkkonggg/vega-ui/dialog"
import type * as DrawerContract from "@jackkkonggg/vega-ui/drawer"
import type * as HoverCardContract from "@jackkkonggg/vega-ui/hover-card"
import type { OverlayCase } from "@jackkkonggg/vega-ui/overlay"
import { overlayCases } from "@jackkkonggg/vega-ui/overlay/contract-cases"
import type * as PopoverContract from "@jackkkonggg/vega-ui/popover"
import type * as SheetContract from "@jackkkonggg/vega-ui/sheet"
import type * as TooltipContract from "@jackkkonggg/vega-ui/tooltip"
import { describe, expect, it } from "vitest"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  type AlertDialogDescription,
  type AlertDialogFooter,
  type AlertDialogHeader,
  type AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./bases/ui-sdk/ui/alert-dialog"
import {
  Dialog,
  DialogClose,
  DialogContent,
  type DialogDescription,
  type DialogFooter,
  type DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./bases/ui-sdk/ui/dialog"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  type DrawerDescription,
  type DrawerFooter,
  type DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "./bases/ui-sdk/ui/drawer"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "./bases/ui-sdk/ui/hover-card"
import {
  Popover,
  PopoverContent,
  type PopoverDescription,
  type PopoverHeader,
  type PopoverTitle,
  PopoverTrigger,
} from "./bases/ui-sdk/ui/popover"
import {
  Sheet,
  SheetClose,
  SheetContent,
  type SheetDescription,
  type SheetFooter,
  type SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./bases/ui-sdk/ui/sheet"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "./bases/ui-sdk/ui/tooltip"
import { installContractHarness, replayOverlayOnWeb } from "./contract-harness"

type Props<T> = T extends React.JSXElementConstructor<infer P> ? P : never

export type WebOverlaysMeetContracts = [
  Expect<Conforms<Props<typeof Dialog>, DialogContract.DialogProps>>,
  Expect<
    Conforms<Props<typeof DialogTrigger>, DialogContract.DialogTriggerProps>
  >,
  Expect<
    Conforms<Props<typeof DialogContent>, DialogContract.DialogContentProps>
  >,
  Expect<
    Conforms<Props<typeof DialogHeader>, DialogContract.DialogHeaderProps>
  >,
  Expect<
    Conforms<Props<typeof DialogFooter>, DialogContract.DialogFooterProps>
  >,
  Expect<Conforms<Props<typeof DialogTitle>, DialogContract.DialogTitleProps>>,
  Expect<
    Conforms<
      Props<typeof DialogDescription>,
      DialogContract.DialogDescriptionProps
    >
  >,
  Expect<Conforms<Props<typeof DialogClose>, DialogContract.DialogCloseProps>>,
  Expect<Conforms<Props<typeof Sheet>, SheetContract.SheetProps>>,
  Expect<Conforms<Props<typeof SheetTrigger>, SheetContract.SheetTriggerProps>>,
  Expect<Conforms<Props<typeof SheetContent>, SheetContract.SheetContentProps>>,
  Expect<Conforms<Props<typeof SheetHeader>, SheetContract.SheetHeaderProps>>,
  Expect<Conforms<Props<typeof SheetFooter>, SheetContract.SheetFooterProps>>,
  Expect<Conforms<Props<typeof SheetTitle>, SheetContract.SheetTitleProps>>,
  Expect<
    Conforms<
      Props<typeof SheetDescription>,
      SheetContract.SheetDescriptionProps
    >
  >,
  Expect<Conforms<Props<typeof SheetClose>, SheetContract.SheetCloseProps>>,
  Expect<Conforms<Props<typeof Drawer>, DrawerContract.DrawerProps>>,
  Expect<
    Conforms<Props<typeof DrawerTrigger>, DrawerContract.DrawerTriggerProps>
  >,
  Expect<
    Conforms<Props<typeof DrawerContent>, DrawerContract.DrawerContentProps>
  >,
  Expect<
    Conforms<Props<typeof DrawerHeader>, DrawerContract.DrawerHeaderProps>
  >,
  Expect<
    Conforms<Props<typeof DrawerFooter>, DrawerContract.DrawerFooterProps>
  >,
  Expect<Conforms<Props<typeof DrawerTitle>, DrawerContract.DrawerTitleProps>>,
  Expect<
    Conforms<
      Props<typeof DrawerDescription>,
      DrawerContract.DrawerDescriptionProps
    >
  >,
  Expect<Conforms<Props<typeof DrawerClose>, DrawerContract.DrawerCloseProps>>,
  Expect<
    Conforms<Props<typeof AlertDialog>, AlertDialogContract.AlertDialogProps>
  >,
  Expect<
    Conforms<
      Props<typeof AlertDialogTrigger>,
      AlertDialogContract.AlertDialogTriggerProps
    >
  >,
  Expect<
    Conforms<
      Props<typeof AlertDialogContent>,
      AlertDialogContract.AlertDialogContentProps
    >
  >,
  Expect<
    Conforms<
      Props<typeof AlertDialogHeader>,
      AlertDialogContract.AlertDialogHeaderProps
    >
  >,
  Expect<
    Conforms<
      Props<typeof AlertDialogFooter>,
      AlertDialogContract.AlertDialogFooterProps
    >
  >,
  Expect<
    Conforms<
      Props<typeof AlertDialogMedia>,
      AlertDialogContract.AlertDialogMediaProps
    >
  >,
  Expect<
    Conforms<
      Props<typeof AlertDialogTitle>,
      AlertDialogContract.AlertDialogTitleProps
    >
  >,
  Expect<
    Conforms<
      Props<typeof AlertDialogDescription>,
      AlertDialogContract.AlertDialogDescriptionProps
    >
  >,
  Expect<
    Conforms<
      Props<typeof AlertDialogAction>,
      AlertDialogContract.AlertDialogActionProps
    >
  >,
  Expect<
    Conforms<
      Props<typeof AlertDialogCancel>,
      AlertDialogContract.AlertDialogCancelProps
    >
  >,
  Expect<Conforms<Props<typeof Popover>, PopoverContract.PopoverProps>>,
  Expect<
    Conforms<Props<typeof PopoverTrigger>, PopoverContract.PopoverTriggerProps>
  >,
  Expect<
    Conforms<Props<typeof PopoverContent>, PopoverContract.PopoverContentProps>
  >,
  Expect<
    Conforms<Props<typeof PopoverHeader>, PopoverContract.PopoverHeaderProps>
  >,
  Expect<
    Conforms<Props<typeof PopoverTitle>, PopoverContract.PopoverTitleProps>
  >,
  Expect<
    Conforms<
      Props<typeof PopoverDescription>,
      PopoverContract.PopoverDescriptionProps
    >
  >,
  Expect<Conforms<Props<typeof Tooltip>, TooltipContract.TooltipProps>>,
  Expect<
    Conforms<Props<typeof TooltipTrigger>, TooltipContract.TooltipTriggerProps>
  >,
  Expect<
    Conforms<Props<typeof TooltipContent>, TooltipContract.TooltipContentProps>
  >,
  Expect<Conforms<Props<typeof HoverCard>, HoverCardContract.HoverCardProps>>,
  Expect<
    Conforms<
      Props<typeof HoverCardTrigger>,
      HoverCardContract.HoverCardTriggerProps
    >
  >,
  Expect<
    Conforms<
      Props<typeof HoverCardContent>,
      HoverCardContract.HoverCardContentProps
    >
  >,
]

installContractHarness()

/** Each kind's fixture, with the focusable elements named in `overlayFixtureStops`. */
function fixture(c: OverlayCase, track: (open: boolean) => void) {
  const root = { ...c.options, onOpenChange: track }
  const fields = (
    <>
      <input aria-label="first" />
      <button aria-label="second">Second</button>
    </>
  )
  switch (c.kind) {
    case "dialog":
      return (
        <Dialog {...root}>
          <DialogTrigger aria-label="trigger">Open</DialogTrigger>
          <DialogContent showCloseButton={false}>
            <DialogTitle>Title</DialogTitle>
            {fields}
            <DialogClose aria-label="close">Close</DialogClose>
          </DialogContent>
        </Dialog>
      )
    case "sheet":
      return (
        <Sheet {...root}>
          <SheetTrigger aria-label="trigger">Open</SheetTrigger>
          <SheetContent showCloseButton={false}>
            <SheetTitle>Title</SheetTitle>
            {fields}
            <SheetClose aria-label="close">Close</SheetClose>
          </SheetContent>
        </Sheet>
      )
    case "drawer":
      return (
        <Drawer {...root}>
          <DrawerTrigger aria-label="trigger">Open</DrawerTrigger>
          <DrawerContent>
            <DrawerTitle>Title</DrawerTitle>
            {fields}
            <DrawerClose aria-label="close">Close</DrawerClose>
          </DrawerContent>
        </Drawer>
      )
    case "alert-dialog":
      return (
        <AlertDialog onOpenChange={track}>
          <AlertDialogTrigger aria-label="trigger">Open</AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogTitle>Delete?</AlertDialogTitle>
            <AlertDialogCancel aria-label="cancel">Cancel</AlertDialogCancel>
            <AlertDialogAction aria-label="action">Delete</AlertDialogAction>
          </AlertDialogContent>
        </AlertDialog>
      )
    case "popover":
      return (
        <Popover {...root}>
          <PopoverTrigger aria-label="trigger">Open</PopoverTrigger>
          <PopoverContent>{fields}</PopoverContent>
        </Popover>
      )
    case "tooltip":
      return (
        <Tooltip {...root}>
          <TooltipTrigger aria-label="trigger">Hint</TooltipTrigger>
          <TooltipContent>Add to library</TooltipContent>
        </Tooltip>
      )
    case "hover-card":
      return (
        <HoverCard {...root}>
          <HoverCardTrigger aria-label="trigger" href="#profile">
            @vega
          </HoverCardTrigger>
          <HoverCardContent>
            <a aria-label="inner" href="#follow">
              Follow
            </a>
          </HoverCardContent>
        </HoverCard>
      )
  }
}

describe("web overlays meet the overlay contract", () => {
  const runnable = overlayCases.filter((c) => !c.webSkip)
  it.each(runnable)("$name", async (c) => {
    expect(await replayOverlayOnWeb(c, (track) => fixture(c, track))).toEqual({
      open: c.open,
      focused: c.focused,
    })
  })
})

describe("web nested dialogs follow the stack rules", () => {
  it("closes one layer per Escape and returns focus to each trigger", async () => {
    const changes: string[] = []
    const nested: OverlayCase = {
      name: "nested",
      kind: "dialog",
      steps: [],
      open: false,
      focused: "",
    }
    await replayOverlayOnWeb(nested, () => (
      <Dialog onOpenChange={(open) => changes.push(`outer ${open}`)}>
        <DialogTrigger aria-label="trigger">Account</DialogTrigger>
        <DialogContent showCloseButton={false}>
          <DialogTitle>Account</DialogTitle>
          <Dialog onOpenChange={(open) => changes.push(`inner ${open}`)}>
            <DialogTrigger aria-label="inner-trigger">Password</DialogTrigger>
            <DialogContent showCloseButton={false}>
              <DialogTitle>Password</DialogTitle>
              <input aria-label="inner-field" />
            </DialogContent>
          </Dialog>
        </DialogContent>
      </Dialog>
    ))
    const press = (label: string) =>
      act(async () =>
        document.querySelector<HTMLElement>(`[aria-label="${label}"]`)!.click()
      )
    const escape = () =>
      act(async () => {
        document.activeElement!.dispatchEvent(
          new KeyboardEvent("keydown", {
            key: "Escape",
            bubbles: true,
            cancelable: true,
          })
        )
      })
    await press("trigger")
    await press("inner-trigger")
    expect(document.activeElement?.getAttribute("aria-label")).toBe(
      "inner-field"
    )
    await escape()
    expect(changes).toEqual(["outer true", "inner true", "inner false"])
    expect(document.activeElement?.getAttribute("aria-label")).toBe(
      "inner-trigger"
    )
    await escape()
    expect(changes.at(-1)).toBe("outer false")
    expect(document.activeElement?.getAttribute("aria-label")).toBe("trigger")
  })
})
