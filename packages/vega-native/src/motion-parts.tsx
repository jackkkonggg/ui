import React, { useState } from "react"
import { Animated, View } from "react-native"

import { motion, useMotionValue, useReducedMotion } from "./motion"

export function ChoiceMark({
  selected,
  smallScale = 0.78,
  children,
}: {
  selected: boolean
  smallScale?: number
  children: React.ReactNode
}) {
  const opacity = useMotionValue(Number(selected), motion.snap)
  const scale = useMotionValue(
    selected ? 1 : smallScale,
    motion.release,
    motion.spring
  )
  return (
    <Animated.View
      accessible={false}
      pointerEvents="none"
      style={{ opacity, transform: [{ scale }] }}
    >
      {children}
    </Animated.View>
  )
}

export function DisclosureCaret({
  open,
  closedAngle = 0,
  openAngle = 180,
  children,
}: {
  open: boolean
  closedAngle?: number
  openAngle?: number
  children: React.ReactNode
}) {
  const angle = useMotionValue(
    open ? openAngle : closedAngle,
    motion.release,
    motion.spring
  )
  return (
    <Animated.View
      accessible={false}
      style={{
        transform: [
          {
            rotate: angle.interpolate({
              inputRange: [0, 360],
              outputRange: ["0deg", "360deg"],
            }),
          },
        ],
      }}
    >
      {children}
    </Animated.View>
  )
}

// Measure unconstrained content once it opens. Remove its interactive subtree after collapse.
export function DisclosurePanel({
  open,
  children,
}: {
  open: boolean
  children: React.ReactNode
}) {
  const reduced = useReducedMotion()
  const [height, measure] = useState(0)
  const [present, setPresent] = useState(open)
  const [progress] = useState(() => new Animated.Value(Number(open)))
  React.useLayoutEffect(() => {
    if (open) setPresent(true)
    if (reduced) {
      progress.setValue(Number(open))
      setPresent(open)
      return
    }
    const run = Animated.timing(progress, {
      toValue: Number(open),
      duration: open ? motion.ui : motion.snap,
      easing: motion.ease,
      useNativeDriver: false,
      isInteraction: false,
    })
    run.start(({ finished }) => {
      if (finished && !open) setPresent(false)
    })
    return () => run.stop()
  }, [open, reduced, progress])
  if (!open && !present) return null
  return (
    <Animated.View
      accessibilityElementsHidden={!open}
      importantForAccessibility={open ? "auto" : "no-hide-descendants"}
      pointerEvents={open ? "auto" : "none"}
      style={{
        height: Animated.multiply(progress, height),
        overflow: "hidden",
      }}
    >
      <View
        onLayout={(e) => measure(e.nativeEvent.layout.height)}
        style={{ position: "absolute", left: 0, right: 0, top: 0 }}
      >
        {children}
      </View>
    </Animated.View>
  )
}
