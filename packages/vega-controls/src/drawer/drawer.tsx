"use client"

import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer"
import { css, html } from "react-strict-dom"

import { away, drawerParts } from "../drawer-parts"
import { useOpenState } from "../open-state"
import { useOverlayLayer } from "../use-overlay-layer"
import { sizes } from "../values.css"
import { resolveStyles } from "../web-classes"
import { drawerFace, drawerScrim } from "./drawer-face"
import type { DrawerProps } from "./drawer.types"

export type { DrawerProps }

/** Web: Base UI's drawer owns the swipe, focus and dismissal; the scrim and panel wear the shared face. */
export function Drawer({
  title,
  tone = "page",
  children,
  testId,
  ...openState
}: DrawerProps) {
  const [open, setOpen] = useOpenState(openState)
  const [layer, setAnchor] = useOverlayLayer(open)
  const player = tone === "player"
  return (
    <>
      <span ref={setAnchor} hidden />
      <DrawerPrimitive.Root
        open={open}
        onOpenChange={setOpen}
        swipeDirection="right"
      >
        <DrawerPrimitive.Portal container={layer}>
          {player && (
            <DrawerPrimitive.Backdrop
              render={(props, state) => (
                <div
                  {...props}
                  {...resolveStyles([
                    drawerParts.window,
                    drawerParts.overPlayer,
                    drawerFace.scrim,
                    drawerScrim,
                    away(state)
                      ? drawerFace.scrimHidden
                      : drawerFace.scrimShown,
                    state.transitionStatus === "ending" && drawerParts.inert,
                  ])}
                />
              )}
            />
          )}
          <DrawerPrimitive.Viewport
            render={
              <div
                {...resolveStyles([
                  drawerParts.window,
                  drawerParts.inert,
                  player && drawerParts.overPlayer,
                ])}
              />
            }
          >
            <DrawerPrimitive.Popup
              data-slot="drawer"
              // A list inside opens in the drawer, so a press on it stays inside.
              data-menu-layer=""
              data-testid={testId}
              render={(props, state) => (
                <div
                  {...props}
                  style={undefined}
                  inert={state.transitionStatus === "ending"}
                  {...resolveStyles([
                    placement.panel,
                    player && placement.beside,
                    drawerFace.panel,
                    drawerFace[tone],
                    drawerFace.motion,
                    away(state) ? placement.hidden : placement.shown,
                    state.transitionStatus === "ending"
                      ? drawerFace.leaving
                      : drawerFace.entering,
                    state.swiping && drawerFace.dragged,
                    state.transitionStatus === "ending" && drawerParts.inert,
                  ])}
                />
              )}
            >
              <DrawerPrimitive.Title
                render={<h2 {...resolveStyles([drawerParts.unseen])} />}
              >
                <html.span>{title}</html.span>
              </DrawerPrimitive.Title>
              {children}
            </DrawerPrimitive.Popup>
          </DrawerPrimitive.Viewport>
        </DrawerPrimitive.Portal>
      </DrawerPrimitive.Root>
    </>
  )
}

const placement = css.create({
  panel: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    width: "100%",
    pointerEvents: "auto",
    outline: "none",
  },
  beside: { maxWidth: sizes.drawerWidth },
  hidden: { transform: "translateX(100%)" },
  // Base UI's variable follows the finger.
  shown: { transform: "translateX(var(--drawer-swipe-movement-x, 0px))" },
})
