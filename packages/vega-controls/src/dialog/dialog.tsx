"use client"

import { useRef } from "react"
import {
  DialogBackdrop,
  DialogContent,
  DialogDescription,
  Dialog as DialogRoot,
  DialogTitle,
} from "@ui-sdk/react/dialog"
import { css } from "react-strict-dom"

import { fullscreenLayer } from "../fullscreen-layer"
import { useControlsHost } from "../host"
import { useOpenState } from "../open-state"
import { dialog as recipe } from "../recipes"
import { colors, sizes } from "../values.css"
import { classesOf } from "../web-classes"
import {
  DialogBody,
  DialogDescriptionFace,
  dialogFace,
  DialogTitleFace,
} from "./dialog-face"
import { DialogSheet } from "./dialog-sheet"
import type { DialogProps } from "./dialog.types"

export type { DialogProps }

/** Web: the SDK owns the layer, focus and dismissal; the scrim and panel wear the shared face. */
export function Dialog(props: DialogProps) {
  const [open, setOpen] = useOpenState(props)
  const { useCompact } = useControlsHost()
  const compact = useCompact()
  if (compact && props.compactSheet && !props.bare)
    return <DialogSheet {...props} open={open} onOpenChange={setOpen} />
  return <CenteredDialog {...props} open={open} onOpenChange={setOpen} />
}

function CenteredDialog({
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
  bare = false,
  open,
  onOpenChange: setOpen,
}: DialogProps & { open: boolean; onOpenChange: (open: boolean) => void }) {
  const footer = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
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
        // Without a footer the panel has the keyboard: its first field would open ringed, as if chosen.
        initialFocus={() =>
          actions?.length
            ? footer.current?.querySelectorAll("button")[initialAction]
            : panel.current
        }
        ref={panel}
        className={() =>
          classesOf([
            placement.panel,
            dialogFace.panel,
            bare ? placement.reading : dialogFace.body,
            dialogFace.panelMotion,
            open ? dialogFace.panelShown : dialogFace.panelHidden,
          ])
        }
        aria-label={bare ? title : undefined}
        style={{ width }}
      >
        {bare ? (
          children
        ) : (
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
            onClose={
              showCloseButton && dismissible ? () => setOpen(false) : undefined
            }
          >
            {children}
          </DialogBody>
        )}
      </DialogContent>
    </DialogRoot>
  )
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
    maxWidth: `calc(100% - 2 * ${sizes.dialogMargin})`,
    maxHeight: `calc(100dvh - 2 * ${sizes.dialogMargin})`,
    overflowY: "auto",
    overscrollBehavior: "contain",
  },
  /** The children scroll inside it, under a heading that stays. */
  reading: {
    display: "flex",
    flexDirection: "column",
    maxHeight: `min(${sizes.dialogReadingHeightFraction} * 100vh, ${sizes.dialogReadingMaxHeight})`,
    overflowY: "hidden",
    color: colors.popoverForeground,
  },
})
