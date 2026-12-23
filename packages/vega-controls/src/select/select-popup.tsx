"use client"

import { useRef, useState } from "react"
import {
  SelectContent,
  SelectItem,
  Select as SelectRoot,
  SelectTrigger,
} from "@ui-sdk/react/select"
import { css } from "react-strict-dom"

import { FocusRing } from "../focus-ring"
import { useOpenState } from "../open-state"
import { overlayLayer } from "../overlay-layer"
import { popupFace } from "../popup/popup-face"
import { popupMarks } from "../popup/popup-marks"
import { popup, select as recipe } from "../recipes"
import { sizes } from "../values.css"
import { classesOf, resolveStyles } from "../web-classes"
import {
  OptionContents,
  optionFace,
  TriggerContents,
  triggerFace,
} from "./select-face"
import type { SelectProps } from "./select.types"

/** Web: the SDK owns focus, the highlight, type-ahead and dismissal; the trigger and the list wear the shared face. */
export default function SelectPopup({
  face,
  onValueChange,
  disabled = false,
  align = "start",
  testId,
  onWarm,
  ...props
}: SelectProps & { face: readonly unknown[] }) {
  const { label, options, value } = props
  const [open, setOpen] = useOpenState(props)
  const [hovered, setHovered] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const [layer, setLayer] = useState<HTMLElement | null>(null)
  // An option's note takes Escape first. One press still closes the whole list, as for the other options.
  function closeFromNote() {
    setOpen(false)
    trigger.current?.focus({ preventScroll: true })
  }
  return (
    <SelectRoot
      items={options.map((option) => ({
        value: option.value,
        label: option.label,
      }))}
      value={value}
      onValueChange={(next) => {
        if (typeof next === "string" && next !== value) onValueChange(next)
      }}
      open={open}
      onOpenChange={(next) => {
        if (next && onWarm)
          for (const neighbour of neighbours(options, value)) onWarm(neighbour)
        if (next) setLayer(overlayLayer(trigger.current))
        setOpen(next)
      }}
      disabled={disabled}
    >
      <SelectTrigger
        ref={trigger}
        aria-label={label}
        data-testid={testId}
        data-slot="select-trigger"
        // `motion.css` answers the pointer for every control of this name.
        className={`vega-press ${
          resolveStyles([
            ...face,
            hovered && !disabled && triggerFace.hovered,
            open && triggerFace.open,
          ]).className ?? ""
        }`}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") setHovered(true)
        }}
        onPointerLeave={() => setHovered(false)}
      >
        <TriggerContents {...props} open={open} />
        <FocusRing />
      </SelectTrigger>
      <SelectContent
        container={layer ?? undefined}
        aria-label={label}
        side="bottom"
        align={align}
        alignItemWithTrigger={false}
        sideOffset={recipe.offset}
        collisionPadding={popup.margin}
        data-vega-motion="popup-face"
        // Drawn inside a drawer, the list would hand every mouse press to the drawer's swipe and never hear the click.
        data-base-ui-swipe-ignore=""
        className={() =>
          classesOf([
            popupFace.surface,
            popupFace.ringed,
            popupFace.motion,
            popupMarks.pose,
            placement.list,
            props.fullWidth && placement.asWide,
          ])
        }
      >
        {options.map((option) => {
          const chosen = option.value === value
          return (
            <SelectItem
              key={option.value}
              value={option.value}
              label={option.label}
              disabled={option.disabled}
              aria-description={option.description}
              onPointerEnter={onWarm && (() => onWarm(option.value))}
              onFocus={onWarm && (() => onWarm(option.value))}
              className={({ highlighted }) =>
                resolveStyles([
                  optionFace.row,
                  highlighted && optionFace.highlighted,
                  chosen && optionFace.chosen,
                  option.disabled && optionFace.disabled,
                ]).className ?? ""
              }
            >
              <OptionContents
                option={option}
                chosen={chosen}
                onEscape={closeFromNote}
              />
            </SelectItem>
          )
        })}
      </SelectContent>
    </SelectRoot>
  )
}

/** The options either side of the chosen one, the next first: the likeliest next choices. */
function neighbours(options: SelectProps["options"], chosen: string): string[] {
  const index = options.findIndex((option) => option.value === chosen)
  if (index < 0) return []
  return [options[index + 1], options[index - 1]].flatMap((option) =>
    option ? [option.value] : []
  )
}

const placement = css.create({
  /** The popup's own variable, which it writes on the positioner. */
  asWide: { width: "var(--anchor-width)" },
  list: {
    position: "relative",
    zIndex: 50,
    width: sizes.selectWidth,
    maxWidth: `calc(100vw - 2 * ${sizes.popupMargin})`,
    maxHeight: "var(--available-height)",
    overflowX: "hidden",
    overflowY: "auto",
    pointerEvents: "auto",
  },
})
