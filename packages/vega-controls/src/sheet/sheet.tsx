"use client"

import { useRef, useState } from "react"
import { Drawer } from "@base-ui/react/drawer"
import { css, html } from "react-strict-dom"

import { useOpenState } from "../open-state"
import { overlayLayer } from "../overlay-layer"
import { sizes, tints } from "../values.css"
import { resolveStyles } from "../web-classes"
import {
  SheetDescriptionFace,
  sheetFace,
  SheetHandle,
  SheetTitleFace,
} from "./sheet-face"
import type { SheetProps } from "./sheet.types"

export type { SheetProps }

type DrawerState = {
  transitionStatus?: "starting" | "ending" | "idle" | undefined
  swiping?: boolean
}
const hidden = ({ transitionStatus }: DrawerState) =>
  transitionStatus === "starting" || transitionStatus === "ending"

/**
 * Web: Base UI's drawer owns the drag, focus and dismissal; the scrim and panel wear the shared face. Focus moves into
 * the sheet unless its content already took it, and returns to what had it.
 */
export function Sheet({
  title,
  description,
  hideHeading = false,
  autoFocus = true,
  rest = "content",
  tone = "page",
  children,
  testId,
  ...openState
}: SheetProps) {
  const [open, setOpen] = useOpenState(openState)
  const popup = useRef<HTMLDivElement>(null)
  // The sheet's place in the page, from which it finds its layer each time it opens; the layer stays through the fall.
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const [layer, setLayer] = useState<HTMLElement | null>(null)
  const [shown, setShown] = useState(open)
  if (open !== shown) {
    setShown(open)
    if (open) setLayer(overlayLayer(anchor))
  }
  return (
    <>
      <span ref={setAnchor} hidden />
      <Drawer.Root open={open} onOpenChange={setOpen} swipeDirection="down">
        <Drawer.Portal container={layer ?? undefined}>
          <Drawer.Backdrop
            render={(props, state) => (
              <div
                {...props}
                style={undefined}
                {...resolveStyles([
                  placement.scrim,
                  sheetFace.scrim,
                  tone === "page" ? sheetFace.pageScrim : sheetFace.playerScrim,
                  hidden(state) ? sheetFace.scrimHidden : sheetFace.scrimShown,
                  state.transitionStatus === "ending" && placement.inert,
                ])}
              />
            )}
          />
          <Drawer.Viewport
            render={
              <div
                {...resolveStyles([
                  placement.viewport,
                  placement.inert,
                  tone === "player" && placement.overPlayer,
                ])}
              />
            }
          >
            <Drawer.Popup
              ref={popup}
              data-slot="sheet"
              // A list inside opens in the sheet, so a press on it stays inside.
              data-menu-layer=""
              data-testid={testId}
              initialFocus={() =>
                autoFocus && !popup.current?.contains(document.activeElement)
              }
              render={(props, state) => (
                <div
                  {...props}
                  style={undefined}
                  {...resolveStyles([
                    placement.panel,
                    rest === "tall" && placement.tall,
                    sheetFace.panel,
                    sheetFace[tone],
                    tone === "player" && placement.raised,
                    sheetFace.motion,
                    hidden(state) ? placement.hidden : placement.shown,
                    state.transitionStatus === "ending"
                      ? sheetFace.falling
                      : sheetFace.rising,
                    state.swiping && sheetFace.dragged,
                    state.transitionStatus === "ending" && placement.inert,
                  ])}
                />
              )}
            >
              <html.div style={placement.header}>
                <SheetHandle />
                <html.div
                  style={hideHeading ? placement.unseen : placement.heading}
                >
                  <Drawer.Title render={<h2 {...plain} />}>
                    <SheetTitleFace>{title}</SheetTitleFace>
                  </Drawer.Title>
                  {Boolean(description) && (
                    <Drawer.Description render={<p {...plain} />}>
                      <SheetDescriptionFace>{description}</SheetDescriptionFace>
                    </Drawer.Description>
                  )}
                </html.div>
              </html.div>
              <Drawer.Content
                render={<div {...resolveStyles([placement.content])} />}
              >
                {children}
              </Drawer.Content>
            </Drawer.Popup>
          </Drawer.Viewport>
        </Drawer.Portal>
      </Drawer.Root>
    </>
  )
}

const placement = css.create({
  scrim: { position: "fixed", inset: 0, zIndex: 50 },
  inert: { pointerEvents: "none" },
  viewport: { position: "fixed", inset: 0, zIndex: 50 },
  overPlayer: { zIndex: 100 },
  panel: {
    position: "absolute",
    insetInline: 0,
    bottom: 0,
    marginInline: "auto",
    width: "100%",
    maxWidth: sizes.sheetMaxWidth,
    maxHeight: `calc(${sizes.sheetCapFraction} * 100svh)`,
    pointerEvents: "auto",
    outline: "none",
  },
  // Over the lit frame around it. A native sheet dims the whole window and has none.
  raised: { boxShadow: `0 -20px 50px ${tints.sheetPlayerShadow}` },
  tall: { height: `calc(${sizes.sheetCapFraction} * 100svh)` },
  hidden: { transform: "translateY(100%)" },
  // Base UI's variable follows the finger.
  shown: { transform: "translateY(var(--drawer-swipe-movement-y, 0px))" },
  header: {
    display: "flex",
    flexDirection: "column",
    flexShrink: 0,
    touchAction: "none",
    paddingTop: sizes.sheetHeaderPaddingTop,
    paddingInline: sizes.sheetHeaderPaddingX,
    paddingBottom: sizes.sheetHeaderPaddingBottom,
  },
  heading: {
    display: "flex",
    flexDirection: "column",
    gap: sizes.sheetHeadingGap,
    marginTop: sizes.sheetHeadingTop,
  },
  unseen: {
    position: "absolute",
    width: 1,
    height: 1,
    overflow: "hidden",
    clipPath: "inset(50%)",
    whiteSpace: "nowrap",
  },
  plain: { margin: 0, font: "inherit" },
  /** Scrolls a body taller than the sheet; a body that scrolls itself fills it. */
  content: {
    display: "flex",
    flexDirection: "column",
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: "auto",
    minHeight: 0,
    overflowY: "auto",
    overscrollBehavior: "contain",
    paddingBottom: "env(safe-area-inset-bottom, 0px)",
  },
})
const plain = resolveStyles([placement.plain])
