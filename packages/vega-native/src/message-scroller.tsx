import React, {
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react"
import { Animated, ScrollView, View, type ViewStyle } from "react-native"

import { Button } from "./controls"
import { Icon, usePalette } from "./foundations"
import { MessageBlur } from "./message-blur"
import { motion, useMotionValue, useReducedMotion } from "./motion"
import { OverlayBackground } from "./overlay-background"
import { ScrollFadeView } from "./scroll-fade"

export function MessageEntrySurface({
  blur,
  children,
  style,
}: {
  blur?: Animated.Value
  children: React.ReactNode
  style: React.ComponentProps<typeof Animated.View>["style"]
}) {
  if (blur) {
    return (
      <MessageBlur
        blurRadius={blur.interpolate({
          inputRange: [0, 1],
          outputRange: [4, 0],
        })}
        style={style}
      >
        {children}
      </MessageBlur>
    )
  }
  return <Animated.View style={style}>{children}</Animated.View>
}

type MessageItem = { id: string; anchor?: boolean; content: React.ReactNode }
export type MessageScrollerHandle = {
  scrollToStart: () => void
  scrollToEnd: () => void
  scrollToMessage: (id: string) => void
}
export type MessageScrollerState = {
  canScrollUp: boolean
  canScrollDown: boolean
  currentAnchorId?: string
}
type Position = "start" | "end" | "last-anchor"
type Pending = {
  kind: "start" | "end" | "message"
  id?: string
  margin?: number
  animated: boolean
}
export function MessageScroller({
  children,
  items,
  height = 240,
  fill = false,
  autoScroll,
  initialPosition = "end",
  scrollMargin = 0,
  previousItemPeek = 64,
  controllerRef,
  onStateChange,
  contentStyle,
  busy = false,
}: {
  children?: React.ReactNode
  items?: readonly MessageItem[]
  height?: number
  fill?: boolean
  autoScroll?: boolean
  initialPosition?: Position
  scrollMargin?: number
  previousItemPeek?: number
  controllerRef?: React.Ref<MessageScrollerHandle>
  onStateChange?: (state: MessageScrollerState) => void
  contentStyle?: ViewStyle
  busy?: boolean
}) {
  const p = usePalette(),
    scroll = useRef<ScrollView>(null),
    rects = useRef(new Map<string, { y: number; height: number }>())
  const frame = useRef({ height: 0, content: 0, y: 0 }),
    [bottom, setBottom] = useState(0),
    [canScrollDown, setDown] = useState(false)
  const pending = useRef<Pending | null>(null),
    holding = useRef<{ id: string; margin: number } | null>(null),
    initial = useRef(true),
    following = useRef(true),
    manual = useRef(false)
  const reduced = useReducedMotion()
  const opacity = useMotionValue(Number(canScrollDown), motion.snap)
  const travel = useMotionValue(
    Number(canScrollDown),
    motion.release,
    motion.spring
  )
  const previous = useRef({ last: "", anchor: "" }),
    lastState = useRef<MessageScrollerState | undefined>(undefined)
  const callback = useRef(onStateChange)
  callback.current = onStateChange
  const gap = items ? 32 : 10,
    padding = items ? 24 : 4
  const anchor = items?.reduce<string | undefined>(
      (id, item) => (item.anchor ? item.id : id),
      undefined
    ),
    last = items?.at(-1)?.id
  function publish() {
    const { content, height, y } = frame.current
    if (!height || !content) return
    let current: string | undefined
    for (const item of items ?? []) {
      const rect = rects.current.get(item.id)
      if (item.anchor && rect) {
        current ??= item.id
        if (rect.y <= y + scrollMargin + previousItemPeek + 1) current = item.id
      }
    }
    const state = {
      canScrollUp: y > 2,
      canScrollDown: content - height - y > 2,
      currentAnchorId: current,
    }
    setDown(state.canScrollDown)
    const before = lastState.current
    if (
      !before ||
      before.canScrollUp !== state.canScrollUp ||
      before.canScrollDown !== state.canScrollDown ||
      before.currentAnchorId !== current
    ) {
      lastState.current = state
      callback.current?.(state)
    }
  }
  function apply() {
    const target = pending.current,
      m = frame.current
    if (!target || !scroll.current || !m.height || !m.content) return
    holding.current =
      target.kind === "message" && target.id
        ? { id: target.id, margin: target.margin ?? scrollMargin }
        : null
    const rect = target.id ? rects.current.get(target.id) : undefined
    if (target.kind === "message" && !rect) return
    const y =
      target.kind === "end"
        ? Math.max(0, m.content - m.height)
        : target.kind === "message"
          ? Math.max(0, rect!.y - (target.margin ?? scrollMargin))
          : 0
    measureTail()
    if (target.kind === "message" && y > Math.max(0, m.content - m.height) + 2)
      return
    const offset = Math.min(y, Math.max(0, m.content - m.height))
    scroll.current.scrollTo({
      y: offset,
      animated: target.animated && !reduced,
    })
    frame.current.y = offset
    pending.current = null
    publish()
  }
  function request(kind: Pending["kind"], id?: string, animated = true) {
    if (kind === "message" && !items?.some((item) => item.id === id)) return
    manual.current = false
    following.current = kind === "end"
    pending.current = { kind, id, animated }
    apply()
  }
  useImperativeHandle(controllerRef, () => ({
    scrollToStart: () => request("start"),
    scrollToEnd: () => request("end"),
    scrollToMessage: (id) => request("message", id),
  }))
  function measureTail() {
    if (!items || !last) return
    const held = holding.current
    const active = held ? rects.current.get(held.id) : undefined,
      end = rects.current.get(last)
    if (!end || !frame.current.height) return
    const extra = active
      ? Math.max(
          0,
          frame.current.height -
            (end.y + end.height - active.y) -
            (held?.margin ?? 0) -
            padding
        )
      : 0
    if (extra !== bottom) setBottom(extra)
  }
  useLayoutEffect(() => {
    const old = previous.current
    const prepended = !!last && last === old.last
    if (initial.current) {
      pending.current = {
        kind:
          initialPosition === "last-anchor" && anchor
            ? "message"
            : initialPosition === "start"
              ? "start"
              : "end",
        id: initialPosition === "last-anchor" ? anchor : undefined,
        margin: scrollMargin + previousItemPeek,
        animated: false,
      }
      initial.current = false
    } else if (
      anchor &&
      anchor !== old.anchor &&
      !prepended &&
      !manual.current
    ) {
      pending.current = {
        kind: "message",
        id: anchor,
        animated: true,
        margin: scrollMargin + previousItemPeek,
      }
    }
    if (items) {
      const ids = new Set(items.map((item) => item.id))
      for (const id of rects.current.keys())
        if (!ids.has(id)) rects.current.delete(id)
    }
    previous.current = { last: last ?? "", anchor: anchor ?? "" }
    measureTail()
    apply()
  }, [last, anchor, initialPosition, previousItemPeek])
  return (
    <View style={fill ? { flex: 1, minHeight: 0 } : { height }}>
      <ScrollFadeView
        fadeStart={false}
        ref={scroll}
        nestedScrollEnabled
        accessibilityLabel="Conversation"
        accessibilityState={{ busy }}
        accessibilityLiveRegion="polite"
        style={{ flex: 1 }}
        maintainVisibleContentPosition={{ minIndexForVisible: 0 }}
        scrollEventThrottle={16}
        contentContainerStyle={{
          gap,
          padding,
          ...contentStyle,
          paddingBottom: padding + bottom,
        }}
        onLayout={(e) => {
          frame.current.height = e.nativeEvent.layout.height
          measureTail()
          apply()
          publish()
        }}
        onScrollBeginDrag={() => {
          manual.current = true
          following.current = false
          pending.current = null
        }}
        onScroll={(e) => {
          const { layoutMeasurement, contentSize, contentOffset } =
            e.nativeEvent
          if (contentOffset.y < frame.current.y - 3) manual.current = true
          frame.current = {
            height: layoutMeasurement.height,
            content: contentSize.height,
            y: contentOffset.y,
          }
          following.current =
            contentSize.height - layoutMeasurement.height - contentOffset.y < 24
          if (following.current) manual.current = false
          publish()
        }}
        onContentSizeChange={(_, h) => {
          frame.current.content = h
          if (!pending.current && (autoScroll ?? !items) && following.current)
            pending.current = { kind: "end", animated: false }
          apply()
          publish()
        }}
      >
        {items
          ? items.map((item) => (
              <View
                key={item.id}
                collapsable={false}
                onLayout={(event) => {
                  const { y, height } = event.nativeEvent.layout
                  rects.current.set(item.id, { y, height })
                  measureTail()
                  apply()
                  publish()
                }}
              >
                {item.content}
              </View>
            ))
          : children}
      </ScrollFadeView>
      <OverlayBackground
        covered={!canScrollDown}
        pointerEvents={canScrollDown ? "box-none" : "none"}
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 16,
          alignItems: "center",
        }}
      >
        <Animated.View
          style={{
            opacity,
            transform: [
              {
                translateY: travel.interpolate({
                  inputRange: [0, 1],
                  outputRange: [8, 0],
                }),
              },
              {
                scale: travel.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.95, 1],
                }),
              },
            ],
          }}
        >
          <Button
            disabled={!canScrollDown}
            size="icon-sm"
            variant="outline"
            aria-label="Jump to latest"
            style={{
              alignSelf: "center",
              borderRadius: 16,
              backgroundColor: p.background,
            }}
            onClick={() => request("end")}
          >
            <Icon name="caret-down" />
          </Button>
        </Animated.View>
      </OverlayBackground>
    </View>
  )
}
