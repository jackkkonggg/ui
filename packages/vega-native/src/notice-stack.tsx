import React, { useEffect, useRef, useState } from "react"
import { radii } from "@jackkkonggg/vega-tokens"
import {
  AccessibilityInfo,
  Animated,
  PanResponder,
  Platform,
  StyleSheet,
  View,
} from "react-native"

import { hoverEvents } from "./focus"
import { usePalette } from "./foundations"
import { motion, nativeMotionDriver, useMotionValue } from "./motion"
import { OverlayBackground } from "./overlay-background"
import { sonnerEase, usePresentation } from "./overlay-motion"

export type NoticePosition =
  `${"top" | "bottom"}-${"left" | "center" | "right"}`
export type Notice = {
  owner: string
  closing?: boolean
  onDismiss?: () => void
  onPauseChange?: (paused: boolean) => void
  variant: "toast" | "sonner"
  content: React.ReactNode
  position: NoticePosition
}

export function NoticeStack({
  notices,
  position,
  blocked,
  onExited,
}: {
  notices: Notice[]
  position: NoticePosition
  blocked: boolean
  onExited: (owner: string) => void
}) {
  const [heights, measure] = useState<Record<string, number>>({})
  const [hovered, hover] = useState(false),
    [focused, focus] = useState(false)
  const [reading, setReading] = useState(false),
    [touched, touch] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => {
    let mounted = true
    const listener = AccessibilityInfo.addEventListener(
      "screenReaderChanged",
      setReading
    )
    void AccessibilityInfo.isScreenReaderEnabled()
      .then((value) => {
        if (mounted) setReading(value)
      })
      .catch(() => {})
    return () => {
      mounted = false
      listener.remove()
      clearTimeout(timer.current)
    }
  }, [])
  const expanded = hovered || focused || touched || reading
  useEffect(() => {
    for (const n of notices) n.onPauseChange?.(expanded || blocked)
  }, [expanded, blocked, notices])
  useEffect(() => {
    measure((previous) => {
      if (
        Object.keys(previous).every((key) =>
          notices.some((n) => n.owner === key)
        )
      )
        return previous
      return Object.fromEntries(
        notices
          .filter((n) => n.owner in previous)
          .map((n) => [n.owner, previous[n.owner]])
      )
    })
  }, [notices])
  const items = [...notices].reverse()
  const front = items.find((n) => !n.closing) ?? items[0]
  const frontHeight = heights[front.owner] ?? 0
  const top = position.startsWith("top")
  let depth = 0,
    fullHeight = 0,
    stackHeight = 0
  const cards = items.map((notice, i) => {
    const sonner = notice.variant === "sonner"
    const gap = sonner ? 14 : 12
    const scale = expanded ? 1 : Math.max(0, 1 - depth * (sonner ? 0.05 : 0.1))
    const offset = expanded
      ? fullHeight
      : depth * gap + (sonner ? 0 : (1 - scale) * frontHeight)
    const visible = depth < 3 || !sonner
    if (visible)
      stackHeight = Math.max(
        stackHeight,
        offset +
          (expanded ? (heights[notice.owner] ?? frontHeight) : frontHeight)
      )
    const card = (
      <NoticeCard
        key={notice.owner}
        notice={notice}
        depth={depth}
        zIndex={items.length - i}
        expanded={expanded}
        visible={visible}
        scale={scale}
        offset={(top ? 1 : -1) * offset}
        frontHeight={frontHeight}
        onMeasure={(h) =>
          measure((old) =>
            old[notice.owner] === h ? old : { ...old, [notice.owner]: h }
          )
        }
        onExited={() => onExited(notice.owner)}
      />
    )
    if (!notice.closing) {
      fullHeight += (heights[notice.owner] ?? frontHeight) + gap
      depth++
    }
    return card
  })
  return (
    <View
      pointerEvents="box-none"
      style={{
        position: "absolute",
        display: blocked ? "none" : "flex",
        ...(top ? { top: 16 } : { bottom: 16 }),
        left: 16,
        right: 16,
        alignItems: position.endsWith("left")
          ? "flex-start"
          : position.endsWith("right")
            ? "flex-end"
            : "center",
      }}
    >
      <View
        pointerEvents="box-none"
        {...hoverEvents(
          () => hover(true),
          () => hover(false)
        )}
        onFocus={() => focus(true)}
        onBlur={() => focus(false)}
        onTouchStart={() => {
          if (Platform.OS !== "macos" && items.length > 1) {
            clearTimeout(timer.current)
            touch(true)
          }
        }}
        onTouchEnd={() => {
          if (Platform.OS !== "macos")
            timer.current = setTimeout(() => touch(false), 2500)
        }}
        style={{
          height: stackHeight || 1,
          width: "100%",
          maxWidth: front.variant === "sonner" ? 356 : 384,
        }}
      >
        {cards}
      </View>
    </View>
  )
}

function NoticeCard({
  notice,
  frontHeight,
  depth,
  scale,
  offset,
  zIndex,
  expanded,
  visible,
  onMeasure,
  onExited,
}: {
  notice: Notice
  frontHeight: number
  depth: number
  scale: number
  offset: number
  zIndex: number
  expanded: boolean
  visible: boolean
  onMeasure: (height: number) => void
  onExited: () => void
}) {
  const palette = usePalette()
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [swipe] = useState(() => new Animated.ValueXY())
  const vector = useRef<{ x: number; y: number } | null>(null)
  const closing = !!notice.closing
  const top = notice.position.startsWith("top"),
    sonner = notice.variant === "sonner"
  const {
    offset: travel,
    opacity,
    reduce,
  } = usePresentation(!closing, size.height > 0, onExited, notice.variant)
  const latest = useRef({ size, notice, reduce })
  latest.current = { size, notice, reduce }
  const [responder] = useState(() => {
    function reset() {
      if (latest.current.reduce) swipe.setValue({ x: 0, y: 0 })
      else
        Animated.timing(swipe, {
          toValue: { x: 0, y: 0 },
          duration: motion.release,
          easing: motion.spring,
          useNativeDriver: nativeMotionDriver,
          isInteraction: false,
        }).start()
    }
    return PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) =>
        !!latest.current.notice.onDismiss &&
        Math.max(Math.abs(g.dx), Math.abs(g.dy)) > 6,
      onPanResponderGrant: () => {
        swipe.stopAnimation()
        vector.current = null
      },
      onPanResponderMove: (_, g) =>
        swipe.setValue(
          Math.abs(g.dx) >= Math.abs(g.dy)
            ? { x: g.dx, y: 0 }
            : { x: 0, y: g.dy }
        ),
      onPanResponderRelease: (_, g) => {
        const horizontal = Math.abs(g.dx) >= Math.abs(g.dy)
        const displacement = horizontal ? g.dx : g.dy,
          velocity = horizontal ? g.vx : g.vy
        const extent = horizontal
          ? latest.current.size.width
          : latest.current.size.height
        if (
          Math.abs(displacement) <= Math.min(45, extent / 2) &&
          Math.abs(velocity) <= 0.65
        ) {
          reset()
          return
        }
        const distance = Math.sign(displacement || velocity) * extent * 1.5
        vector.current = horizontal
          ? { x: distance, y: 0 }
          : { x: 0, y: distance }
        latest.current.notice.onDismiss?.()
      },
      onPanResponderTerminate: reset,
    })
  })
  const end =
    closing && vector.current
      ? vector.current
      : { x: 0, y: (top ? -1 : 1) * size.height * (sonner ? 1 : 1.5) }
  const duration = sonner ? 400 : motion.release,
    easing = sonner ? sonnerEase : motion.spring
  const shift = useMotionValue(offset, duration, easing),
    shrink = useMotionValue(scale, duration, easing)
  const pileOpacity = useMotionValue(
    Number(visible),
    sonner ? 400 : motion.snap,
    sonner ? sonnerEase : motion.ease
  )
  const concealed = !expanded && depth > 0
  const contentOpacity = useMotionValue(
    Number(!concealed),
    sonner ? 400 : motion.snap,
    sonner ? sonnerEase : motion.ease
  )
  const collapsed = useMotionValue(
    Number(concealed),
    sonner ? 400 : motion.snap,
    sonner ? sonnerEase : motion.ease,
    false
  )
  const height =
    size.height && frontHeight
      ? collapsed.interpolate({
          inputRange: [0, 1],
          outputRange: [size.height, frontHeight],
        })
      : undefined
  return (
    <OverlayBackground
      covered={closing || !visible || concealed}
      pointerEvents={closing || !visible ? "none" : "box-none"}
      style={{
        position: "absolute",
        ...(top ? { top: 0 } : { bottom: 0 }),
        zIndex,
        width: "100%",
      }}
    >
      <Animated.View
        style={{
          opacity: pileOpacity,
          transformOrigin: sonner
            ? "center"
            : top
              ? "center top"
              : "center bottom",
          transform: [{ translateY: shift }, { scale: shrink }],
        }}
      >
        <Animated.View
          {...responder.panHandlers}
          style={{
            opacity,
            transform: [
              {
                translateX: Animated.add(
                  swipe.x,
                  Animated.multiply(travel, end.x)
                ),
              },
              {
                translateY: Animated.add(
                  swipe.y,
                  Animated.multiply(travel, end.y)
                ),
              },
            ],
          }}
        >
          <Animated.View
            style={{ height, borderRadius: radii.lg, overflow: "hidden" }}
          >
            <View
              pointerEvents="none"
              style={[
                StyleSheet.absoluteFill,
                {
                  borderWidth: 1,
                  borderColor: palette.border,
                  backgroundColor: palette.popover,
                  borderRadius: radii.lg,
                },
              ]}
            />
            <Animated.View
              pointerEvents={concealed ? "none" : "auto"}
              onLayout={({ nativeEvent: { layout } }) => {
                if (!layout.height) return
                setSize((old) =>
                  old.width === layout.width && old.height === layout.height
                    ? old
                    : { width: layout.width, height: layout.height }
                )
                onMeasure(layout.height)
              }}
              style={{
                opacity: contentOpacity,
                ...(height
                  ? { position: "absolute", top: 0, left: 0, right: 0 }
                  : {}),
              }}
            >
              {notice.content}
            </Animated.View>
          </Animated.View>
        </Animated.View>
      </Animated.View>
    </OverlayBackground>
  )
}
