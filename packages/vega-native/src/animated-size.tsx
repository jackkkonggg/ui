import React, { type ReactNode } from "react"
import { spacing } from "@jackkkonggg/vega-tokens"
import { Animated, View, type ViewStyle } from "react-native"

import { motion, useMotionValue } from "./motion"

export type AnimatedSizeProps = {
  axis?: "width" | "height" | "both"
  children: ReactNode
}

type Size = { width: number; height: number; changed: boolean }

/** Less than this is rounding, not a lack of room. */
const SLACK = 0.5
/** A line that ends in an ellipsis is narrower than its room by up to the letter it left out. */
const LETTER = 16

/** The inner view stays intrinsic while the outer view drives sibling layout. */
export function AnimatedSize({ axis = "both", children }: AnimatedSizeProps) {
  return <SizeSlot axis={axis}>{children}</SizeSlot>
}

function SizeSlot({
  axis,
  children,
  gap,
}: AnimatedSizeProps & { gap?: number }) {
  const [size, setSize] = React.useState<Size>()
  // Set while the parent leaves less width than the content asks for: the content then keeps to it, and its words can
  // end in an ellipsis.
  const [room, setRoom] = React.useState<number>()
  const given = React.useRef(Infinity)
  const moving = React.useRef(false)
  const fitWidth = axis !== "height"
  const fitHeight = axis !== "width"
  const duration = size?.changed ? motion.ui : 0
  const width = useMotionValue(
    fitWidth ? (size?.width ?? 0) : 0,
    duration,
    motion.ease,
    false
  )
  const height = useMotionValue(
    fitHeight ? (size?.height ?? 0) : 0,
    duration,
    motion.ease,
    false
  )
  const wanted = size?.width
  const fit = () => {
    if (!fitWidth || wanted === undefined || moving.current) return
    setRoom(given.current < wanted - SLACK ? given.current : undefined)
  }
  // On its way to a new width the slot is narrower than its content for a moment.
  React.useEffect(() => {
    if (!size) return
    if (!size.changed) return fit()
    moving.current = true
    const settled = setTimeout(() => {
      moving.current = false
      if (fitWidth)
        setRoom(given.current < size.width - SLACK ? given.current : undefined)
    }, motion.ui + 60)
    return () => {
      moving.current = false
      clearTimeout(settled)
    }
  }, [size, fitWidth])
  return (
    <Animated.View
      onLayout={({ nativeEvent }) => {
        given.current = nativeEvent.layout.width
        fit()
      }}
      style={{
        width: fitWidth ? (size?.changed ? width : size?.width) : undefined,
        height: fitHeight ? (size?.changed ? height : size?.height) : undefined,
        flexDirection: fitWidth ? "row" : "column",
        justifyContent: fitWidth ? "center" : "flex-start",
        alignSelf: fitWidth ? "center" : "stretch",
        // A line cut to its room starts where the room does.
        alignItems: !fitWidth
          ? "stretch"
          : room === undefined
            ? "center"
            : "flex-start",
        // Yoga measures a row's content free of the row's width only when the row scrolls. It clips as `hidden` does.
        overflow: fitWidth ? "scroll" : "hidden",
        ...(fitWidth && { flexShrink: 1, minWidth: 0 }),
      }}
    >
      <View
        style={[
          gap === undefined ? { flexShrink: 0 } : row(gap),
          { maxWidth: room },
        ]}
        onLayout={({ nativeEvent: { layout } }) => {
          const { height } = layout
          // Kept to the room there is, it says how wide it may be, unless what it holds became shorter than that.
          const kept = room !== undefined && layout.width >= room - LETTER
          const width = kept && size ? size.width : layout.width
          setSize((current) =>
            current &&
            (!fitWidth || current.width === width) &&
            (!fitHeight || current.height === height)
              ? current
              : { width, height, changed: current !== undefined }
          )
        }}
      >
        {children}
      </View>
    </Animated.View>
  )
}

type RowProps = { children: ReactNode; gap?: number }

export function AnimatedContent({
  children,
  axis = "width",
  gap = 0,
}: AnimatedSizeProps & RowProps) {
  return (
    <SizeSlot axis={axis} gap={gap}>
      {children}
    </SizeSlot>
  )
}

function row(gap: number): ViewStyle {
  return { flexShrink: 0, flexDirection: "row", alignItems: "center", gap }
}

export function ActionGroup({
  children,
  gap = spacing.sm,
  wrap = false,
  style,
}: RowProps & { wrap?: boolean; style?: ViewStyle }) {
  return (
    <View style={[row(gap), wrap && { flexWrap: "wrap" }, style]}>
      {children}
    </View>
  )
}
