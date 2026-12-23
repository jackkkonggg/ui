import { useRef, useState } from "react"
import {
  recordPress,
  useTabList,
  useTabStop,
  type TabList,
} from "@jackkkonggg/vega-native/controls"
import { Pressable, StyleSheet, View } from "react-native"
import { html } from "react-strict-dom"

import { useControlsHost } from "../host.native"
import {
  SegmentFace,
  segmentsBox,
  type Segment,
  type SegmentsProps,
} from "./segments-face"

export type { SegmentsProps }

/** React Native: one stop for Tab, whose arrows move the keyboard along the segments and leave the choice to a press. */
export function Segments({ label, items }: SegmentsProps) {
  const { useTouch } = useControlsHost()
  const touch = useTouch()
  const { keys, list } = useTabList({
    value: items.find((item) => item.selected)?.value,
    select: (value) => items.find((item) => item.value === value)?.onPress(),
    orientation: "horizontal",
    activation: "manual",
    strip: NO_STRIP,
  })
  return (
    <View {...keys} accessibilityLabel={label} style={styles.group}>
      <html.div
        style={segmentsBox(items.every((item) => item.icon !== undefined))}
      >
        {items.map((item) => (
          <SegmentButton
            key={item.value}
            item={item}
            list={list}
            touch={touch}
          />
        ))}
      </html.div>
    </View>
  )
}

const NO_STRIP = { current: null }

function SegmentButton({
  item,
  list,
  touch,
}: {
  item: Segment
  list: TabList
  touch: boolean
}) {
  const { onPress, onBlur, ...stop } = useTabStop(list, { value: item.value })
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  // A click gives the segment the keyboard too, and that draws no ring.
  const clicked = useRef(false)
  return (
    <Pressable
      {...stop}
      accessibilityRole="button"
      accessibilityLabel={item.label}
      accessibilityState={{ selected: item.selected }}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => {
        clicked.current = false
        setHovered(false)
      }}
      onFocus={() => setFocused(!clicked.current)}
      onBlur={() => {
        clicked.current = false
        setFocused(false)
        onBlur()
      }}
      onPress={(event) => {
        clicked.current = !recordPress(event)
        onPress()
      }}
      style={styles.segment}
    >
      <SegmentFace
        icon={item.icon}
        selected={item.selected}
        hovered={hovered}
        focused={focused}
        touch={touch}
      >
        {item.label}
      </SegmentFace>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  group: { alignSelf: "center" },
  segment: { cursor: "pointer" },
})
