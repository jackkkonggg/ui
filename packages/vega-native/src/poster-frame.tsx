import React, { createContext, useContext, type ReactNode } from "react"
import { pressScale } from "@jackkkonggg/vega-tokens"
import {
  Animated,
  Easing,
  StyleSheet,
  View,
  type ViewStyle,
} from "react-native"

import { hoverEvents } from "./focus"
import { motion, useMotionValue, useReducedMotion } from "./motion"
import { recordPointer } from "./motion-input"
import { useControlRadii } from "./radius"

type PosterVariant = "landscape" | "portrait"
const growth = 0.02
const lift = 2

/** Apply the returned props to a scroll view whose page size excludes this bleed. */
export function posterClearance(
  width: number,
  height: number,
  variant: PosterVariant = "landscape"
) {
  const horizontal = Math.ceil((width * growth) / 2)
  const vertical =
    Math.ceil((height * growth) / 2) + (variant === "portrait" ? lift : 0)
  return {
    style: { marginHorizontal: -horizontal, marginVertical: -vertical },
    contentContainerStyle: {
      paddingHorizontal: horizontal,
      paddingVertical: vertical,
    },
  }
}

const Zoom = createContext<Animated.Value | null>(null)

/** Zoom the bitmap inside its clip while captions and overlaid controls keep their size. */
export function PosterArtwork({ children }: { children: ReactNode }) {
  const scale = useContext(Zoom)
  if (!scale) return children
  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, { transform: [{ scale }] }]}
    >
      {children}
    </Animated.View>
  )
}

export function PosterFrame({
  children,
  highlighted = false,
  variant = "landscape",
  style,
}: {
  children: ReactNode
  highlighted?: boolean
  variant?: PosterVariant
  style?: ViewStyle
}) {
  const radii = useControlRadii()
  const [hovered, setHovered] = React.useState(false)
  const [pressed, setPressed] = React.useState(false)
  const reduced = useReducedMotion()
  const raised = hovered || highlighted
  const portrait = variant === "portrait"
  const zoom = useMotionValue(
    !portrait && raised && !reduced ? 1.04 : 1,
    motion.gentle
  )
  const translateY = useMotionValue(
    portrait && raised && !reduced ? -lift : 0,
    motion.snap
  )
  const scale = useMotionValue(
    pressed && !reduced ? pressScale.press : 1,
    pressed ? motion.press : motion.release,
    motion.spring
  )
  const opacity = useMotionValue(
    raised ? 0.85 : 0.1,
    motion.snap,
    Easing.linear
  )
  const borderRadius = style?.borderRadius ?? radii.lg
  return (
    <Animated.View
      {...hoverEvents(
        () => {
          recordPointer()
          setHovered(true)
        },
        () => {
          setHovered(false)
          setPressed(false)
        }
      )}
      onTouchStart={() => {
        recordPointer()
        setPressed(true)
      }}
      onTouchEnd={() => setPressed(false)}
      onTouchCancel={() => setPressed(false)}
      style={[
        style,
        {
          borderRadius,
          overflow: "visible",
          transform: [{ translateY }, { scale }],
        },
      ]}
    >
      <View style={{ flex: 1, overflow: "hidden", borderRadius }}>
        <Zoom.Provider value={portrait ? null : zoom}>{children}</Zoom.Provider>
      </View>
      {portrait && (
        <Animated.View
          accessible={false}
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            { borderRadius, borderWidth: 1, borderColor: "#ffffff", opacity },
          ]}
        />
      )}
    </Animated.View>
  )
}
