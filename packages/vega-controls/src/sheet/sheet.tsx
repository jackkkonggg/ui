"use client"

import { useRef } from "react"
import { Drawer } from "@base-ui/react/drawer"
import { css, html } from "react-strict-dom"

import { Button } from "../button/button"
import { away, drawerParts } from "../drawer-parts"
import { useControlsHost } from "../host"
import { useOpenState } from "../open-state"
import { useOverlayLayer } from "../use-overlay-layer"
import { sizes } from "../values.css"
import { resolveStyles } from "../web-classes"
import {
  SheetDescriptionFace,
  sheetFace,
  SheetHandle,
  SheetTitleFace,
} from "./sheet-face"
import type { SheetProps } from "./sheet.types"

export type { SheetProps }

/**
 * Web: Base UI's drawer owns the drag, focus and dismissal; the scrim and panel wear the shared face. Focus moves into
 * the sheet unless its content already took it, and returns to what had it.
 */
export function Sheet({
  title,
  description,
  hideHeading = false,
  autoFocus = true,
  showCloseButton = false,
  dismissible = true,
  onExited,
  rest = "content",
  tone = "page",
  children,
  testId,
  ...openState
}: SheetProps) {
  const [open, setOpen] = useOpenState(openState)
  const popup = useRef<HTMLDivElement>(null)
  const [layer, setAnchor] = useOverlayLayer(open)
  return (
    <>
      <span ref={setAnchor} hidden />
      <Drawer.Root
        open={open}
        onOpenChange={(next, event) => {
          if (!next && !dismissible) event.cancel()
          else setOpen(next)
        }}
        onOpenChangeComplete={(shown) => {
          if (!shown) onExited?.()
        }}
        disablePointerDismissal={!dismissible}
        swipeDirection="down"
      >
        <Drawer.Portal container={layer}>
          <Drawer.Backdrop
            render={(props, state) => (
              <div
                {...props}
                style={undefined}
                {...resolveStyles([
                  drawerParts.window,
                  sheetFace.scrim,
                  tone === "page" ? sheetFace.pageScrim : sheetFace.playerScrim,
                  away(state) ? sheetFace.scrimHidden : sheetFace.scrimShown,
                  state.transitionStatus === "ending" && drawerParts.inert,
                ])}
              />
            )}
          />
          <Drawer.Viewport
            render={
              <div
                {...resolveStyles([
                  drawerParts.window,
                  drawerParts.inert,
                  tone === "player" && drawerParts.overPlayer,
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
                    rest !== "content" && placement.tall,
                    sheetFace.panel,
                    sheetFace[tone],
                    sheetFace.motion,
                    away(state) ? placement.hidden : placement.shown,
                    state.transitionStatus === "ending"
                      ? sheetFace.falling
                      : sheetFace.rising,
                    state.swiping && sheetFace.dragged,
                    state.transitionStatus === "ending" && drawerParts.inert,
                  ])}
                />
              )}
            >
              <html.div style={placement.header}>
                <SheetHandle />
                <html.div style={placement.titleRow}>
                  <html.div
                    style={hideHeading ? drawerParts.unseen : placement.heading}
                  >
                    <Drawer.Title render={<h2 {...plain} />}>
                      <SheetTitleFace>{title}</SheetTitleFace>
                    </Drawer.Title>
                    {Boolean(description) && (
                      <Drawer.Description render={<p {...plain} />}>
                        <SheetDescriptionFace>
                          {description}
                        </SheetDescriptionFace>
                      </Drawer.Description>
                    )}
                  </html.div>
                  {showCloseButton && (
                    <CloseButton
                      disabled={!dismissible}
                      close={() => setOpen(false)}
                    />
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

function CloseButton({
  disabled,
  close,
}: {
  disabled: boolean
  close: () => void
}) {
  const { icons } = useControlsHost()
  return (
    <Button
      icon
      size="lg"
      variant="ghost"
      label="Close"
      onPress={close}
      disabled={disabled}
    >
      {icons.close}
    </Button>
  )
}

const placement = css.create({
  panel: {
    position: "absolute",
    insetInline: 0,
    bottom: 0,
    marginInline: "auto",
    width: "100%",
    maxWidth: sizes.sheetMaxWidth,
    maxHeight: `min(calc(${sizes.sheetCapFraction} * 100dvh), calc(100dvh - env(safe-area-inset-top, 0px)))`,
    paddingLeft: "env(safe-area-inset-left, 0px)",
    paddingRight: "env(safe-area-inset-right, 0px)",
    pointerEvents: "auto",
    outline: "none",
  },
  tall: { height: `calc(${sizes.sheetCapFraction} * 100dvh)` },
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
  titleRow: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: sizes.sheetHeaderPaddingBottom,
  },
  heading: {
    minWidth: 0,
    overflowWrap: "anywhere",
    display: "flex",
    flexDirection: "column",
    gap: sizes.sheetHeadingGap,
    marginTop: sizes.sheetHeadingTop,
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
