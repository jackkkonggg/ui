import React, { useLayoutEffect, useState } from "react"
import { Animated, Easing, I18nManager } from "react-native"

import { hoverEvents } from "./focus"
import { motion, useMotionValue, useReducedMotion } from "./motion"
import { keyboardInput } from "./motion-input"
import { OverlayBackground } from "./overlay-background"

type NavigationPanel = { width: number; content: React.ReactNode }

export function PanelMenuViewport({
  panels,
  index,
  onPointerEnter,
  onPointerLeave,
}: {
  panels: readonly NavigationPanel[]
  index: number
  onPointerEnter?: () => void
  onPointerLeave?: () => void
}) {
  const reduce = useReducedMotion()
  const [transition, setTransition] = useState({ from: index, to: index })
  if (transition.to !== index) setTransition({ from: transition.to, to: index })
  useLayoutEffect(() => {
    if (transition.from === transition.to) return
    const settle = () => setTransition({ from: index, to: index })
    if (reduce || keyboardInput()) {
      settle()
      return
    }
    const timer = setTimeout(settle, motion.snap)
    return () => clearTimeout(timer)
  }, [transition, index, reduce])
  const [measurements, setMeasurements] = useState<{
    height: number
    seen: boolean
  }>({ height: 0, seen: false })
  const width = useMotionValue(
    panels[index].width,
    motion.ui,
    motion.ease,
    false
  )
  const height = useMotionValue(
    measurements.height,
    measurements.seen ? motion.ui : 0,
    motion.ease,
    false
  )
  const direction =
    Math.sign(index - transition.from) * (I18nManager.isRTL ? -1 : 1)
  return (
    <Animated.View
      {...hoverEvents(onPointerEnter, onPointerLeave)}
      style={{
        width,
        height: measurements.height ? height : undefined,
        overflow: "hidden",
      }}
    >
      {panels.map((panel, i) => {
        const active = i === index
        if (!active && i !== transition.from) return null
        return (
          <NavigationContent
            key={i}
            active={active}
            direction={direction}
            animate={transition.from !== index}
            width={panel.width}
            measured={!!measurements.height}
            onMeasure={(h) => {
              if (active && h > 0)
                setMeasurements((last) =>
                  last.height === h
                    ? last
                    : { height: h, seen: last.height > 0 }
                )
            }}
          >
            {panel.content}
          </NavigationContent>
        )
      })}
    </Animated.View>
  )
}

function NavigationContent({
  active,
  direction,
  animate,
  width,
  measured,
  onMeasure,
  children,
}: {
  active: boolean
  direction: number
  animate: boolean
  width: number
  measured: boolean
  onMeasure: (height: number) => void
  children: React.ReactNode
}) {
  const progress = useMotionValue(
    Number(active),
    motion.snap,
    Easing.linear,
    true,
    animate ? 0 : 1
  )
  const dx = (active ? 1 : -1) * direction * 8
  return (
    <OverlayBackground
      covered={!active}
      pointerEvents={active ? "auto" : "none"}
      style={{
        position: measured || !active ? "absolute" : "relative",
        top: 0,
        left: 0,
        width,
      }}
    >
      <Animated.View
        onLayout={(event) => onMeasure(event.nativeEvent.layout.height)}
        style={{
          opacity: progress,
          transform: [
            {
              translateX: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [dx, 0],
              }),
            },
          ],
        }}
      >
        {children}
      </Animated.View>
    </OverlayBackground>
  )
}
