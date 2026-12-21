import React, { useLayoutEffect, useRef, type ReactNode } from "react"
import type { TypeRole } from "@jackkkonggg/vega-tokens"
import { Animated, Easing, useWindowDimensions, View } from "react-native"

import { Skeleton } from "./display"
import { nativeTextStyle, textHeightRounding } from "./foundations"
import { motion, nativeMotionDriver, useReducedMotion } from "./motion"
import { keyboardInput } from "./motion-input"

export function TextLineSkeleton({
  type,
  width = "100%",
}: {
  type: TypeRole
  width?: number | `${number}%`
}) {
  const { width: viewport, fontScale } = useWindowDimensions()
  const { lineHeight, fontSize } = nativeTextStyle(type, viewport)
  const height = lineHeight * fontScale + textHeightRounding(lineHeight)
  return (
    <View aria-hidden style={{ height, justifyContent: "center" }}>
      <Skeleton height={fontSize * fontScale} width={width} />
    </View>
  )
}

type Slot = { fallback: ReactNode }

export function Reveal({
  ready,
  fallback,
  children,
}: Slot & { ready: boolean; children: ReactNode }) {
  const reduce = useReducedMotion()
  const since = useRef(0)
  const [opacity] = React.useState(() => new Animated.Value(1))
  const [retained, setRetained] = React.useState(!ready)

  useLayoutEffect(() => {
    if (!ready) {
      since.current = performance.now()
      opacity.setValue(1)
      setRetained(true)
      return
    }
    if (!retained) return
    if (
      reduce ||
      keyboardInput() ||
      performance.now() - since.current < motion.snap
    ) {
      setRetained(false)
      return
    }
    const fade = Animated.timing(opacity, {
      toValue: 0,
      duration: motion.snap,
      easing: Easing.linear,
      useNativeDriver: nativeMotionDriver,
      isInteraction: false,
    })
    let active = true
    fade.start(() => {
      if (active) setRetained(false)
    })
    return () => {
      active = false
      fade.stop()
    }
  }, [ready, retained, reduce, opacity])

  return (
    <View accessibilityState={{ busy: !ready }} style={{ minWidth: 0 }}>
      {ready && children}
      {(!ready || retained) && (
        <Animated.View
          aria-hidden
          importantForAccessibility="no-hide-descendants"
          pointerEvents="none"
          style={
            ready
              ? { position: "absolute", top: 0, left: 0, right: 0, opacity }
              : undefined
          }
        >
          {fallback}
        </Animated.View>
      )}
    </View>
  )
}

export function Pending<T>({
  value,
  fallback,
  children,
}: Slot & { value: T | undefined; children: (value: T) => ReactNode }) {
  return (
    <Reveal ready={value !== undefined} fallback={fallback}>
      {value !== undefined && children(value)}
    </Reveal>
  )
}
