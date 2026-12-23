import React, {
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"
import { controlHeights } from "@jackkkonggg/vega-tokens"
import {
  carouselKey,
  carouselKeys,
  heroState,
  type HeroControlsProps,
  stepPage,
} from "@jackkkonggg/vega-ui/carousel"
import {
  Animated,
  AppState,
  Easing,
  Platform,
  Pressable,
  View,
} from "react-native"

import { Action } from "./action"
import { useDirection } from "./direction"
import { macCursor } from "./focus"
import { usePalette } from "./foundations"
import { keyboardProps } from "./keys"
import { MorphIcon } from "./morph-icon"
import {
  motion,
  nativeMotionDriver,
  useMotionValue,
  useReducedMotion,
} from "./motion"
import { recordKey, recordPointer } from "./motion-input"

export type { HeroControlsProps }

const dot = 6
const extension = 30
const control = controlHeights.lg
/** A mark's 24 by 48 share of the row, around its dot. */
const slotAround = {
  top: (dot - control) / 2,
  bottom: (dot - control) / 2,
  left: (dot - 24) / 2,
  right: (dot - 24) / 2,
}

/** One adjustable touch target keeps even a compact row of marks operable. */
export function HeroControls(props: HeroControlsProps) {
  const { slides, active, playing, onSelect, onTogglePlaying, onElapsed } =
    props
  const direction = useDirection()
  const [tracking, setTracking] = useState(false)
  const [width, setWidth] = useState(0)
  const [hovered, setHovered] = useState<number>()
  const pressed = useRef<number>(undefined)
  const { visible, page, label, toggleLabel, intervalMs, advancing } =
    heroState(props, tracking)
  const count = visible.length
  if (count < 2) return null
  const extra = width ? Math.min(extension, width / 3) : extension
  const diameter = width ? Math.min(dot, (width - extra) / count / 2) : dot
  function choose(next: number) {
    const index = visible[next - 1]
    if (index !== undefined && index !== active) onSelect(index)
  }
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        flexShrink: 1,
        minWidth: control * 2,
        maxWidth: "100%",
        marginStart: "auto",
      }}
    >
      <Pressable
        accessible
        focusable
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{
          min: 1,
          max: count,
          now: page,
          text: slides[visible[page - 1]!]!.title,
        }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={({ nativeEvent }) => {
          recordKey()
          if (nativeEvent.actionName === "increment")
            choose(stepPage(page, 1, count))
          if (nativeEvent.actionName === "decrement")
            choose(stepPage(page, -1, count))
        }}
        {...keyboardProps(carouselKeys(), (key) => {
          const next = carouselKey(page, key, { count, direction, loop: true })
          if (next !== undefined) choose(next)
        })}
        style={{
          ...macCursor("pointer"),
          flexDirection: "row",
          direction,
          alignItems: "center",
          justifyContent: "space-around",
          width: 24 * count + extension,
          height: control,
          minWidth: control,
          flexShrink: 1,
        }}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        onPressIn={() => {
          recordPointer()
          setTracking(true)
        }}
        onPressOut={() => setTracking(false)}
        onPress={({ nativeEvent: { locationX, locationY } }) => {
          setTracking(false)
          if (
            !width ||
            locationX < 0 ||
            locationX > width ||
            locationY < 0 ||
            locationY > control
          )
            return
          // On macOS a press lands on a mark's own slot, and its place is told from there.
          const slotPressed = pressed.current
          pressed.current = undefined
          if (slotPressed !== undefined)
            return choose(visible.indexOf(slotPressed) + 1)
          const x = direction === "rtl" ? width - locationX : locationX
          const slot = (width - extra) / count
          const before = (page - 1) * slot
          const distance = x - Math.min(extra, Math.max(0, x - before))
          choose(Math.min(count, 1 + Math.floor(distance / slot)))
        }}
      >
        {visible.map((index) => (
          <HeroMark
            key={slides[index]!.key}
            active={index === active}
            rtl={direction === "rtl"}
            diameter={diameter}
            extra={extra}
            hovered={index === hovered}
            onPressSlot={() => {
              pressed.current = index
            }}
            onHover={(over) =>
              setHovered((current) =>
                over ? index : current === index ? undefined : current
              )
            }
          >
            {index === active && (
              <ProgressFill
                key={intervalMs}
                running={advancing}
                intervalMs={intervalMs}
                onElapsed={onElapsed}
                diameter={diameter}
                extra={extra}
              />
            )}
          </HeroMark>
        ))}
      </Pressable>
      <HeroToggle
        playing={playing}
        label={toggleLabel}
        onPress={onTogglePlaying}
      />
    </View>
  )
}

function HeroToggle({
  playing,
  label,
  onPress,
}: {
  playing: boolean
  label: string
  onPress: () => void
}) {
  const [hover, setHover] = useState(false)
  const [pressed, setPressed] = useState(false)
  const opacity = useMotionValue(
    pressed ? 0.7 : hover ? 1 : 0.9,
    motion.snap,
    Easing.linear
  )
  return (
    <Action
      accessibilityLabel={label}
      onPress={onPress}
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={{
        width: control,
        minHeight: control,
        paddingHorizontal: 0,
        justifyContent: "center",
        borderWidth: 0,
        backgroundColor: "transparent",
      }}
    >
      <Animated.View style={{ opacity }}>
        <MorphIcon name="play-pause" active={playing} size={18} />
      </Animated.View>
    </Action>
  )
}

type MarkSize = { diameter: number; extra: number }

function HeroMark({
  active,
  hovered,
  onHover,
  onPressSlot,
  rtl,
  diameter,
  extra,
  children,
}: MarkSize & {
  active: boolean
  hovered: boolean
  onHover: (over: boolean) => void
  onPressSlot: () => void
  rtl: boolean
  children: React.ReactNode
}) {
  const palette = usePalette()
  const lit = useMotionValue(
    Number(hovered && !active),
    motion.snap,
    Easing.linear,
    false
  )
  const amount = useMotionValue(Number(active), motion.ui, motion.ease, false)
  // The mark is far smaller than its share of the row, which is what the pointer is over.
  const reach = {
    onMouseEnter: () => onHover(true),
    onMouseLeave: () => onHover(false),
    onTouchStart: onPressSlot,
  }
  return (
    <View
      accessible={false}
      // On macOS the slot takes the pointer: React Native hovers only a view the pointer can reach.
      pointerEvents={Platform.OS === "macos" ? "box-none" : "none"}
    >
      {Platform.OS === "macos" && (
        <View {...reach} style={{ position: "absolute", ...slotAround }} />
      )}
      <Animated.View
        pointerEvents="none"
        style={{
          width: amount.interpolate({
            inputRange: [0, 1],
            outputRange: [diameter, diameter + extra],
          }),
          height: diameter,
          borderRadius: diameter / 2,
          backgroundColor: palette["muted-foreground"],
          overflow: "hidden",
          transform: [{ scaleX: rtl ? -1 : 1 }],
        }}
      >
        <Animated.View
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            backgroundColor: palette.foreground,
            opacity: lit,
          }}
        />
        {children}
      </Animated.View>
    </View>
  )
}

function subscribeVisibility(notify: () => void) {
  const subscription = AppState.addEventListener("change", notify)
  return () => subscription.remove()
}
const isVisible = () => AppState.currentState === "active"

// Only the current slide mounts a clock. Cancelling a run never advances a slide.
function ProgressFill({
  running,
  intervalMs,
  onElapsed,
  diameter,
  extra,
}: MarkSize &
  Pick<HeroControlsProps, "running" | "onElapsed"> & { intervalMs: number }) {
  const palette = usePalette()
  const reduced = useReducedMotion()
  const visible = useSyncExternalStore(subscribeVisibility, isVisible)
  const [value] = useState(() => new Animated.Value(0))
  const elapsed = useRef(0)
  const completed = useRef(false)
  const finish = useEffectEvent(() => {
    if (running && visible) onElapsed()
  })
  useLayoutEffect(() => {
    if (
      !running ||
      !visible ||
      !Number.isFinite(intervalMs) ||
      intervalMs <= 0 ||
      completed.current
    )
      return
    if (elapsed.current >= intervalMs) {
      completed.current = true
      value.setValue(1)
      finish()
      return
    }
    const start = performance.now()
    value.setValue(elapsed.current / intervalMs)
    const run = Animated.timing(value, {
      toValue: 1,
      duration: intervalMs - elapsed.current,
      easing: Easing.linear,
      useNativeDriver: nativeMotionDriver,
      isInteraction: false,
    })
    let live = true
    run.start(({ finished }) => {
      if (live && finished) {
        completed.current = true
        finish()
      }
    })
    return () => {
      live = false
      run.stop()
      elapsed.current += performance.now() - start
    }
  }, [running, visible, intervalMs, value])
  return (
    <Animated.View
      style={{
        height: diameter,
        width: diameter + extra,
        borderRadius: diameter / 2,
        backgroundColor: palette.foreground,
        transform: [
          {
            translateX: reduced
              ? 0
              : value.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-extra, 0],
                }),
          },
        ],
      }}
    />
  )
}
