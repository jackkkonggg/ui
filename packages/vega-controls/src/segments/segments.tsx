"use client"

import { useState } from "react"
import { Toggle, ToggleGroup } from "@ui-sdk/react/toggle"
import { css } from "react-strict-dom"

import { hoverHandlers } from "../hover"
import { resolveStyles } from "../web-classes"
import {
  SegmentFace,
  segmentsBox,
  type Segment,
  type SegmentsProps,
} from "./segments-face"

export type { SegmentsProps }

/** Web: the SDK moves the keyboard along the segments; one of them is always chosen. */
export function Segments({ label, items }: SegmentsProps) {
  const chosen = items.find((item) => item.selected)
  return (
    <ToggleGroup
      aria-label={label}
      value={chosen ? [chosen.value] : []}
      onValueChange={([next], details) => {
        const item = items.find((entry) => entry.value === next)
        if (!item) return details.cancel()
        item.onPress()
      }}
      {...resolveStyles(
        segmentsBox(items.every((item) => item.icon !== undefined))
      )}
    >
      {items.map((item) => (
        <SegmentButton key={item.value} item={item} />
      ))}
    </ToggleGroup>
  )
}

function SegmentButton({ item }: { item: Segment }) {
  const [hovered, setHovered] = useState(false)
  return (
    <Toggle
      value={item.value}
      aria-label={item.icon === undefined ? undefined : item.label}
      {...hoverHandlers(setHovered)}
      {...resolveStyles([styles.host])}
    >
      <SegmentFace icon={item.icon} selected={item.selected} hovered={hovered}>
        {item.label}
      </SegmentFace>
    </Toggle>
  )
}

const styles = css.create({ host: { outlineStyle: "none", cursor: "pointer" } })
