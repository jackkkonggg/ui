import React from "react"
import {
  Animated,
  Easing,
  View,
  type GestureResponderEvent,
} from "react-native"

import { Action } from "./action"
import { useDirection } from "./direction"
import { macFocusOutline } from "./focus"
import { usePalette } from "./foundations"
import { motion, useMotionValue, useReducedMotion } from "./motion"
import { keyboardInput, recordPointer } from "./motion-input"

/** Spread on a horizontal ScrollView or FlatList. Include the trailing gap in the page width. */
export function railPagingProps(pageWidth: number) {
  return {
    snapToInterval: pageWidth,
    disableIntervalMomentum: true,
    decelerationRate: "fast",
    scrollEventThrottle: 16,
  } as const
}

const pitch = 16

/** A controlled manual pager. Page numbers start at one, as in Carousel. */
export function RailPager({
  count,
  page,
  label,
  onPageChange,
  align = "end",
}: {
  count: number
  page: number
  label: (page: number) => string
  onPageChange: (page: number, animated: boolean) => void
  align?: "center" | "end"
}) {
  const reduce = useReducedMotion()
  const rtl = useDirection() === "rtl"
  const start = React.useRef<{
    x: number
    y: number
    offset: number
    last: number
  } | null>(null)
  if (count < 2) return null

  function scrub({ nativeEvent }: GestureResponderEvent) {
    const drag = start.current
    if (!drag) return
    const dx = nativeEvent.pageX - drag.x
    const index = Math.floor((drag.offset + (rtl ? -dx : dx)) / pitch)
    const next = Math.max(1, Math.min(count, index + 1))
    if (drag.last === next) return
    drag.last = next
    onPageChange(next, !reduce)
  }

  return (
    <View
      onMoveShouldSetResponderCapture={({ nativeEvent }) => {
        const drag = start.current
        if (!drag) return false
        const dx = Math.abs(nativeEvent.pageX - drag.x)
        const dy = Math.abs(nativeEvent.pageY - drag.y)
        if (Math.max(dx, dy) < 4) return false
        if (dy >= dx) start.current = null
        return dx > dy
      }}
      onResponderGrant={scrub}
      onResponderMove={scrub}
      onResponderRelease={(event) => {
        scrub(event)
        start.current = null
      }}
      onResponderTerminate={() => {
        start.current = null
      }}
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: align === "end" ? "flex-end" : "center",
        flexWrap: "wrap",
        flexShrink: 1,
      }}
    >
      {Array.from({ length: count }, (_, i) => (
        <CarouselDash
          key={i}
          active={i + 1 === page}
          label={label(i + 1)}
          onTouchStart={({ nativeEvent: { pageX, pageY, locationX } }) => {
            recordPointer()
            start.current = {
              x: pageX,
              y: pageY,
              last: page,
              offset: i * pitch + (rtl ? pitch - locationX : locationX),
            }
          }}
          onPress={() => onPageChange(i + 1, !reduce && !keyboardInput())}
        />
      ))}
    </View>
  )
}

function CarouselDash({
  active,
  label,
  onPress,
  onTouchStart,
}: {
  onTouchStart: (event: GestureResponderEvent) => void
  active: boolean
  label: string
  onPress: () => void
}) {
  const palette = usePalette()
  const [hover, setHover] = React.useState(false)
  const [focused, setFocused] = React.useState(false)
  const opacity = useMotionValue(
    hover ? 0.95 : active ? 0.85 : 0.25,
    motion.snap,
    Easing.linear
  )
  return (
    <Action
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      onPress={onPress}
      onTouchStart={onTouchStart}
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
      onFocusVisibleChange={setFocused}
      style={{
        minHeight: 48,
        width: pitch,
        paddingHorizontal: 0,
        borderWidth: 0,
        backgroundColor: "transparent",
        justifyContent: "center",
        // The dash itself rings, not the room a finger has round it.
        outlineWidth: 0,
      }}
    >
      <View style={macFocusOutline(focused, palette.ring)}>
        <Animated.View
          pointerEvents="none"
          style={{
            opacity,
            width: 12,
            height: 2,
            backgroundColor: palette.foreground,
          }}
        />
      </View>
    </Action>
  )
}
