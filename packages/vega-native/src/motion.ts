import {
  useEffect,
  useLayoutEffect,
  useState,
  useSyncExternalStore,
} from "react"
import { motionDuration } from "@jackkkonggg/vega-tokens"
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  Pressable,
} from "react-native"

// The sampled linear() curve from Vega's web press, picker and switch recipes.
const springSamples = [
  0, 0.0514, 0.1636, 0.2949, 0.4234, 0.5388, 0.6372, 0.7183, 0.7836, 0.8352,
  0.8754, 0.9064, 0.93, 0.9479, 0.9614, 0.9715, 0.979, 0.9846, 0.9887, 0.9918,
  0.994, 0.9956, 0.9968, 0.9977, 0.9983, 0.9988, 0.9991, 1, 1, 1,
]
export const motion = {
  ...motionDuration,
  ease: Easing.bezier(0.22, 1, 0.36, 1),
  spring(t: number) {
    const x = Math.max(0, Math.min(1, t)) * (springSamples.length - 1)
    const i = Math.floor(x)
    return (
      springSamples[i] +
      ((springSamples[i + 1] ?? 1) - springSamples[i]) * (x - i)
    )
  },
}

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
  const [state] = useState(() => ({
    settled: (reduced ? target : initial) as number | null,
  }))
  useLayoutEffect(() => {
    if (reduced || !duration) {
      value.setValue(target)
      state.settled = target
      return
    }
    if (state.settled === target) return
    state.settled = null
    const run = Animated.timing(value, {
      toValue: target,
      duration,
      easing,
      useNativeDriver: useNativeDriver && nativeMotionDriver,
      isInteraction: false,
    })
    run.start(({ finished }) => {
      if (finished) state.settled = target
    })
    return () => run.stop()
  }, [value, state, target, duration, easing, reduced, useNativeDriver])
  return value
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
