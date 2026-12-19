import React, { useState } from "react"
import { Animated, Easing, View } from "react-native"

import { motion, useMotionValue, useReducedMotion } from "./motion"
import { keyboardInput } from "./motion-input"

export function ChoiceMark({
  selected,
  children,
}: {
  selected: boolean
  /** @deprecated Choice marks now fade in place. */
  smallScale?: number
  children: React.ReactNode
}) {
  const opacity = useMotionValue(Number(selected), motion.snap, Easing.linear)
  return (
    <Animated.View accessible={false} pointerEvents="none" style={{ opacity }}>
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
    motion.snap,
    motion.ease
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

/** Keep children available for measurement until the closing animation finishes. */
export function usePanelPresence(
  visible: boolean,
  target: number,
  duration: number
) {
  const reduced = useReducedMotion()
  const [present, setPresent] = useState(visible)
  const [value] = useState(() => new Animated.Value(target))
  React.useLayoutEffect(() => {
    if (reduced || keyboardInput()) {
      value.setValue(target)
      setPresent(visible)
      return
    }
    if (visible) setPresent(true)
    const run = Animated.timing(value, {
      toValue: target,
      duration,
      easing: motion.ease,
      useNativeDriver: false,
      isInteraction: false,
    })
    run.start(({ finished }) => {
      if (finished && !visible) setPresent(false)
    })
    return () => run.stop()
  }, [visible, target, duration, reduced, value])
  return { value, present: visible || present }
}

export function DisclosurePanel({
  open,
  children,
}: {
  open: boolean
  children: React.ReactNode
}) {
  const [height, measure] = useState(0)
  const { value: progress, present } = usePanelPresence(
    open,
    Number(open),
    open ? motion.ui : motion.snap
  )
  if (!present) return null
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
