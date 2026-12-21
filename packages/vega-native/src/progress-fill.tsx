import React from "react"
import { Animated, type ViewStyle } from "react-native"

import { motion, useMotionValue } from "./motion"

export function ProgressFill({
  progress,
  color,
  style,
}: {
  progress: number
  color: string
  style?: ViewStyle
}): React.JSX.Element {
  const fraction = Number.isFinite(progress)
    ? Math.max(0, Math.min(1, progress))
    : 0
  const fill = useMotionValue(fraction, motion.ui, motion.ease, false)
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        height: "100%",
        backgroundColor: color,
        width: fill.interpolate({
          inputRange: [0, 1],
          outputRange: ["0%", "100%"],
        }),
        ...style,
      }}
    />
  )
}
