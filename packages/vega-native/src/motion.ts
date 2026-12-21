import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"
import { motionCurve, motionDuration } from "@jackkkonggg/vega-tokens"
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  Pressable,
  type PressableProps,
} from "react-native"

import { keyboardInput, recordPointer, recordPress } from "./motion-input"

const springSamples = motionCurve.spring
export const motion = {
  ...motionDuration,
  ease: Easing.bezier(...motionCurve.ease),
  spring(t: number) {
    const x = Math.max(0, Math.min(1, t)) * (springSamples.length - 1)
    const i = Math.floor(x)
    const start = springSamples[i]!
    return start + ((springSamples[i + 1] ?? 1) - start) * (x - i)
  },
}

export const popupMotion = {
  enter: motion.ui,
  exit: motion.snap,
  scale: 0.96,
  travel: 6,
} as const

export const nativeMotionDriver = Platform.OS !== "macos"

export const AnimatedPressable = Animated.createAnimatedComponent(Pressable)

let reduced: boolean | null = null
const listeners = new Set<() => void>()
let subscription:
  | ReturnType<typeof AccessibilityInfo.addEventListener>
  | undefined
function publish(value: boolean) {
  if (value === reduced) return
  reduced = value
  listeners.forEach((notify) => notify())
}
function subscribe(notify: () => void) {
  listeners.add(notify)
  if (!subscription) {
    let receivedEvent = false
    const sub = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      (value) => {
        receivedEvent = true
        publish(value)
      }
    )
    subscription = sub
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        if (subscription === sub && !receivedEvent) publish(value)
      })
      .catch(() => {
        if (subscription === sub && !receivedEvent) publish(true)
      })
  }
  return () => {
    listeners.delete(notify)
    if (!listeners.size) {
      subscription?.remove()
      subscription = undefined
      reduced = null
    }
  }
}
export function useMotionPreference() {
  return useSyncExternalStore(
    subscribe,
    () => reduced,
    () => null
  )
}
export function useReducedMotion() {
  return useMotionPreference() ?? true
}

export function useMotionValue(
  target: number,
  duration: number,
  easing = motion.ease,
  useNativeDriver = true,
  initial = target
) {
  const reduced = useReducedMotion()
  const [value] = useState(() => new Animated.Value(reduced ? target : initial))
  const settled = useRef<number | null>(reduced ? target : initial)
  useLayoutEffect(() => {
    if (reduced || !duration || keyboardInput()) {
      value.setValue(target)
      settled.current = target
      return
    }
    if (settled.current === target) return
    settled.current = null
    const run = Animated.timing(value, {
      toValue: target,
      duration,
      easing,
      useNativeDriver: useNativeDriver && nativeMotionDriver,
      isInteraction: false,
    })
    run.start(({ finished }) => {
      if (finished) settled.current = target
    })
    return () => run.stop()
  }, [value, target, duration, easing, reduced, useNativeDriver])
  return value
}

type PressHandlers = Pick<
  PressableProps,
  "onHoverIn" | "onHoverOut" | "onPressIn" | "onPressOut"
>

export function usePressFeedback(callbacks: PressHandlers) {
  const [hovered, setHovered] = useState(false)
  const [pressed, setPressed] = useState(false)
  const handlers: PressHandlers = {
    onHoverIn(event) {
      recordPointer()
      setHovered(true)
      callbacks.onHoverIn?.(event)
    },
    onHoverOut(event) {
      setHovered(false)
      callbacks.onHoverOut?.(event)
    },
    onPressIn(event) {
      setPressed(!recordPress(event))
      callbacks.onPressIn?.(event)
    },
    onPressOut(event) {
      setPressed(false)
      callbacks.onPressOut?.(event)
    },
  }
  return { hovered, pressed, handlers }
}

export function usePressScale(
  pressed: boolean,
  {
    accessibilityRole = "button",
    accessibilityState,
  }: Pick<PressableProps, "accessibilityRole" | "accessibilityState">,
  hovered = false
) {
  const reduced = useReducedMotion()
  const independent =
    !reduced &&
    (accessibilityRole === "button" || accessibilityRole === "link") &&
    !accessibilityState?.busy &&
    accessibilityState?.expanded === undefined
  const shrink = independent && pressed
  return useMotionValue(
    shrink ? 0.98 : independent && hovered ? 1.02 : 1,
    shrink ? motion.press : motion.release,
    motion.spring
  )
}

export function useMotionLoop(duration: number, easing = Easing.linear) {
  const reduced = useReducedMotion()
  const [value] = useState(() => new Animated.Value(0))
  useEffect(() => {
    value.setValue(0)
    if (reduced) return
    const run = Animated.loop(
      Animated.timing(value, {
        toValue: 1,
        duration,
        easing,
        useNativeDriver: nativeMotionDriver,
        isInteraction: false,
      })
    )
    run.start()
    return () => run.stop()
  }, [duration, easing, reduced, value])
  return value
}
