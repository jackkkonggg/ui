// @vitest-environment jsdom

import { act } from "react"
import {
  overlayCases,
  type OverlayCase,
} from "@jackkkonggg/vega-ui/overlay/contract-cases"
import { describe, expect, it } from "vitest"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./bases/ui-sdk/ui/alert-dialog"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "./bases/ui-sdk/ui/dialog"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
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
  PopoverTrigger,
} from "./bases/ui-sdk/ui/popover"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "./bases/ui-sdk/ui/sheet"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "./bases/ui-sdk/ui/tooltip"
import { installContractHarness, replayOverlayOnWeb } from "./contract-harness"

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
