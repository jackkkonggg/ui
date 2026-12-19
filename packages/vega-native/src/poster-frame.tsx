import React, { useState, type ReactNode } from "react"
import {
  Animated,
  Easing,
  StyleSheet,
  View,
  type ViewStyle,
} from "react-native"

import { hoverEvents } from "./focus"
import { motion, useMotionValue } from "./motion"
import { recordPointer } from "./motion-input"
import { useControlRadii } from "./radius"

/** The enclosing control owns focus, activation and the accessible label. */
export function PosterFrame({
  children,
  highlighted = false,
  style,
}: {
  children: ReactNode
  highlighted?: boolean
  style?: ViewStyle
}) {
  const radii = useControlRadii()
  const [hovered, setHovered] = useState(false)
  const opacity = useMotionValue(
    hovered || highlighted ? 0.85 : 0.1,
    motion.snap,
    Easing.linear
  )
  const borderRadius = style?.borderRadius ?? radii.lg
  return (
    <View
      {...hoverEvents(
        () => {
          recordPointer()
          setHovered(true)
        },
        () => setHovered(false)
      )}
      style={[style, { overflow: "hidden", borderRadius }]}
    >
      {children}
      <Animated.View
        accessible={false}
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          {
            borderRadius,
            borderWidth: 1,
            borderColor: "#ffffff",
            opacity,
          },
        ]}
      />
    </View>
  )
}
