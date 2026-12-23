import React, { type ReactNode } from "react"
import { Animated, View } from "react-native"

import { motion, useMotionValue } from "./motion"

/** Less than this is rounding, not a lack of room. */
const SLACK = 0.5
/** A line that ends in an ellipsis is narrower than its room by up to the letter it left out. */
const LETTER = 16

/** A row whose box follows its content's width. The inner view stays intrinsic while the outer view drives siblings. */
export function AnimatedContent({
  children,
  gap = 0,
}: {
  children: ReactNode
  gap?: number
}) {
  const [size, setSize] = React.useState<{ width: number; changed: boolean }>()
  // Set while the parent leaves less width than the content asks for: the content then keeps to it, and its words can
  // end in an ellipsis.
  const [room, setRoom] = React.useState<number>()
  const given = React.useRef(Infinity)
  const moving = React.useRef(false)
  const width = useMotionValue(
    size?.width ?? 0,
    size?.changed ? motion.ui : 0,
    motion.ease,
    false
  )
  const keepTo = (wanted: number) =>
    setRoom(given.current < wanted - SLACK ? given.current : undefined)
  const fit = () => {
    if (size && !moving.current) keepTo(size.width)
  }
  // On its way to a new width the slot is narrower than its content for a moment.
  React.useEffect(() => {
    if (!size) return
    if (!size.changed) return fit()
    moving.current = true
    const settled = setTimeout(() => {
      moving.current = false
      keepTo(size.width)
    }, motion.ui + 60)
    return () => {
      moving.current = false
      clearTimeout(settled)
    }
  }, [size])
  return (
    <Animated.View
      onLayout={({ nativeEvent }) => {
        given.current = nativeEvent.layout.width
        fit()
      }}
      style={{
        width: size?.changed ? width : size?.width,
        flexDirection: "row",
        justifyContent: "center",
        alignSelf: "center",
        // A line cut to its room starts where the room does.
        alignItems: room === undefined ? "center" : "flex-start",
        // Yoga measures a row's content free of the row's width only when the row scrolls. It clips as `hidden` does.
        overflow: "scroll",
        flexShrink: 1,
        minWidth: 0,
      }}
    >
      <View
        style={{
          flexShrink: 0,
          flexDirection: "row",
          alignItems: "center",
          gap,
          maxWidth: room,
        }}
        onLayout={({ nativeEvent: { layout } }) => {
          // Kept to the room there is, it says how wide it may be, unless what it holds became shorter than that.
          const kept = room !== undefined && layout.width >= room - LETTER
          const width = kept && size ? size.width : layout.width
          setSize((current) =>
            current?.width === width
              ? current
              : { width, changed: current !== undefined }
          )
        }}
      >
        {children}
      </View>
    </Animated.View>
  )
}
