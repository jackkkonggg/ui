"use client"

import { useRef } from "react"
import { sourceOf } from "@ui-sdk/core"
import {
  DialogBackdrop,
  DialogContent,
  DialogDescription,
  Dialog as DialogRoot,
  DialogTitle,
} from "@ui-sdk/react/dialog"
import { css } from "react-strict-dom"
import { merge } from "react-strict-dom/runtime"

import { fullscreenLayer } from "../fullscreen-layer"
import { useOpenState } from "../open-state"
import { dialog as recipe } from "../recipes"
import { media, sizes } from "../values.css"
import {
  DialogBody,
  DialogDescriptionFace,
  dialogFace,
  DialogTitleFace,
} from "./dialog-face"
import type { DialogProps } from "./dialog.types"

export type { DialogProps }

/** Web: the SDK owns the layer, focus and dismissal; the scrim and panel wear the shared face. */
export function Dialog({
  title,
  description,
  onExited,
  trigger,
  children,
  actions,
  initialAction = 0,
  dismissible = true,
  showCloseButton = true,
  width = recipe.width,
  ...openState
}: DialogProps) {
  const [open, setOpen] = useOpenState(openState)
  const footer = useRef<HTMLDivElement>(null)
  return (
    <DialogRoot
      open={open}
      onOpenChange={setOpen}
      onOpenChangeComplete={(shown) => {
        if (!shown) onExited?.()
      }}
      container={fullscreenLayer()}
      dismissible={dismissible}
    >
      {trigger?.({ open, onPress: () => setOpen(true) })}
      <DialogBackdrop
        // `motion.css` settles a keyboard change at once and lets the pointer through a closing panel by this name.
        data-vega-motion="dialog-scrim"
        className={() =>
          classesOf([
            placement.scrim,
            dialogFace.scrim,
            dialogFace.scrimMotion,
            open ? dialogFace.scrimShown : dialogFace.scrimHidden,
          ])
        }
      />
      <DialogContent
        data-slot="dialog-content"
        data-vega-motion="dialog-face"
        initialFocus={
          actions?.length
            ? () => footer.current?.querySelectorAll("button")[initialAction]
            : undefined
        }
        className={() =>
          classesOf([
            placement.panel,
            dialogFace.panel,
            dialogFace.body,
            dialogFace.panelMotion,
            open ? dialogFace.panelShown : dialogFace.panelHidden,
          ])
        }
        style={{ width }}
      >
        <DialogBody
          heading={
            <>
              <DialogTitle
                render={({ id, ref, children }) => (
                  <DialogTitleFace {...{ id, ref, children }} />
                )}
              >
                {title}
              </DialogTitle>
              {description !== undefined && (
                <DialogDescription
                  render={({ id, ref, children }) => (
                    <DialogDescriptionFace {...{ id, ref, children }} />
                  )}
                >
                  {description}
                </DialogDescription>
              )}
            </>
          }
          actions={actions}
          footer={footer}
          onClose={showCloseButton ? () => setOpen(false) : undefined}
        >
          {children}
        </DialogBody>
      </DialogContent>
    </DialogRoot>
  )
}

/**
 * The SDK renders the scrim's and panel's own elements, so the face goes on them as classes, resolved as `html.*`
 * resolves its `style`. SAFETY: `merge` types the compiled form of a style, which every `css.create` entry is by then.
 */
const resolve = merge as unknown as (styles: readonly unknown[]) => {
  className?: string
}
function classesOf(styles: readonly unknown[]) {
  const { className = "" } = resolve(styles)
  return `${className} motion-reduce:transition-none!${sourceOf() === "keyboard" ? " vega-instant" : ""}`
}

const placement = css.create({
  scrim: { position: "fixed", inset: 0 },
  panel: {
    // A grid's rows keep their height where the panel scrolls; a flex column's would shrink.
    display: "grid",
    position: "fixed",
    top: "50%",
    left: "50%",
    translate: "-50% -50%",
    outline: "none",
    fontSize: "14px",
    lineHeight: "20px",
    maxWidth: {
      default: `calc(100% - 2 * ${sizes.dialogMargin})`,
      [media.smUp]: "none",
    },
    maxHeight: `calc(100dvh - 2 * ${sizes.dialogMargin})`,
    overflowY: "auto",
  },
})
