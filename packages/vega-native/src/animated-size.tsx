import React, { type ReactNode } from "react"
import { spacing } from "@jackkkonggg/vega-tokens"
import { Animated, View, type ViewStyle } from "react-native"

import { motion, useMotionValue } from "./motion"

export type AnimatedSizeProps = {
  axis?: "width" | "height" | "both"
  children: ReactNode
}

type Size = { width: number; height: number; changed: boolean }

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
  return (
    <Animated.View
      style={{
        width: fitWidth ? (size?.changed ? width : size?.width) : undefined,
        height: fitHeight ? (size?.changed ? height : size?.height) : undefined,
        flexDirection: fitWidth ? "row" : "column",
        justifyContent: fitWidth ? "center" : "flex-start",
        alignSelf: fitWidth ? "center" : "stretch",
        alignItems: fitWidth ? "center" : "stretch",
        // Yoga measures a row's content free of the row's width only when the row scrolls. It clips as `hidden` does.
        overflow: fitWidth ? "scroll" : "hidden",
      }}
    >
      <View
        style={gap === undefined ? { flexShrink: 0 } : row(gap)}
        onLayout={({ nativeEvent: { layout } }) => {
          const { width, height } = layout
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
