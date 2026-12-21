import React from "react"
import { Animated, Easing } from "react-native"

import { usePalette } from "./foundations"
import { motion, useMotionValue } from "./motion"

export function SelectionIndicator({
  selected,
}: {
  selected: boolean
}): React.JSX.Element {
  const palette = usePalette()
  const opacity = useMotionValue(Number(selected), motion.snap, Easing.linear)
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: "absolute",
        top: 0,
        bottom: 0,
        start: 0,
        width: 2,
        opacity,
        backgroundColor: palette.foreground,
      }}
    />
  )
}
