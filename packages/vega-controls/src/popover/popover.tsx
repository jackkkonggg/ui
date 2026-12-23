"use client"

import { useRef, type ReactElement } from "react"
import {
  PopoverContent,
  Popover as PopoverRoot,
  PopoverTrigger,
} from "@ui-sdk/react/popover"
import { css } from "react-strict-dom"

import { fullscreenLayer } from "../fullscreen-layer"
import { useOpenState } from "../open-state"
import { popupFace } from "../popup/popup-face"
import { popupMarks } from "../popup/popup-marks"
import { popup, popover as recipe } from "../recipes"
import { focusTarget, TriggerSlot } from "../trigger-slot"
import { sizes } from "../values.css"
import { classesOf } from "../web-classes"
import type { PopoverProps } from "./popover.types"

export type { PopoverProps }

/** Web: the SDK owns placement, focus and dismissal; the panel wears the shared popup face. */
export function Popover({
  label,
  trigger,
  side = "bottom",
  align = "start",
  sideOffset = recipe.offset,
  width,
  children,
  ...openState
}: Omit<PopoverProps, "trigger"> & {
  /** An element is the SDK's own trigger: a control that forwards its props and ref. */
  trigger: PopoverProps["trigger"] | ReactElement
}) {
  const [open, setOpen] = useOpenState(openState)
  const slot = useRef<HTMLButtonElement>(null)
  const nested = typeof trigger === "function"
  return (
    <PopoverRoot open={open} onOpenChange={setOpen}>
      {nested ? (
        <PopoverTrigger ref={slot} tabIndex={-1} render={<TriggerSlot />}>
          {trigger({ open })}
        </PopoverTrigger>
      ) : (
        <PopoverTrigger render={trigger} />
      )}
      <PopoverContent
        data-slot="popover-content"
        // `motion.css` lets the pointer through a closing panel by this name.
        data-vega-motion="popup-face"
        aria-label={label}
        container={fullscreenLayer()}
        side={side}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={popup.margin}
        finalFocus={nested ? () => focusTarget(slot.current) : undefined}
        className={() =>
          classesOf([
            popupFace.surface,
            popupFace.ringed,
            popupFace.motion,
            popupMarks.pose,
            placement.panel,
            width === undefined && placement.fitted,
          ])
        }
        style={{ width }}
      >
        {children}
      </PopoverContent>
    </PopoverRoot>
  )
}

const placement = css.create({
  panel: {
    zIndex: 50,
    maxWidth: "var(--available-width)",
    maxHeight: "var(--available-height)",
    overflow: "auto",
    outline: "none",
    fontSize: "14px",
    lineHeight: "20px",
  },
  fitted: {
    width: "max-content",
    maxWidth: `min(${sizes.popupMaxWidth}, var(--available-width))`,
  },
})
