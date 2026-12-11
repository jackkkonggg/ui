import { useLayoutEffect, useMemo, useRef, useState } from "react"
import { sheetPhysics } from "@ui-sdk/core/drawer"
import { projectDistance, rubberBand } from "@ui-sdk/core/gesture"
import { Animated, Easing, PanResponder } from "react-native"

import { motion, nativeMotionDriver, useReducedMotion } from "./motion"

export const sonnerEase = Easing.bezier(0.25, 0.1, 0.25, 1)

// ui-sdk's sheet driver uses response in seconds and velocity in points/ms.
const physics = sheetPhysics.ios
const angularFrequency = (2 * Math.PI) / physics.response
function drawerSpring(
  value: Animated.Value,
  target: number,
  velocity = 0,
  native = true
) {
  const dampingRatio =
    Math.abs(velocity) >= physics.minFlingVelocity
      ? physics.momentumDampingRatio
      : physics.dampingRatio
  return Animated.spring(value, {
    toValue: target,
    stiffness: angularFrequency ** 2,
    damping: 2 * dampingRatio * angularFrequency,
    mass: 1,
    velocity: velocity * 1000,
    restDisplacementThreshold: 0.5,
    restSpeedThreshold: 20,
    isInteraction: false,
    useNativeDriver: native && nativeMotionDriver,
  })
}

export function usePresentation(
  visible: boolean,
  ready: boolean,
  onExited: () => void,
  kind: "popup" | "drawer" | "toast" | "sonner" | "navigation" = "popup",
  distance = 0,
  native = true
) {
  const reduce = useReducedMotion()
  const [opacity] = useState(() => new Animated.Value(0))
  // Use physical points for the drawer's spring settling thresholds.
  const [offset] = useState(
    () => new Animated.Value(kind === "drawer" ? distance : 1)
  )
  const measured = useRef(false)
  const finish = useRef(onExited)
  finish.current = onExited
  useLayoutEffect(() => {
    if (!ready) {
      if (!visible) finish.current()
      return
    }
    const drawer = kind === "drawer",
      sonner = kind === "sonner"
    if (!measured.current && drawer) offset.setValue(distance)
    measured.current = true
    const destination = visible ? 0 : drawer ? distance : 1
    const fading = !drawer || reduce
    const fadeDuration = sonner && !reduce ? 400 : motion.snap
    const travelDuration = sonner ? 400 : visible ? motion.release : motion.snap
    const easing = sonner
      ? sonnerEase
      : visible && kind !== "navigation"
        ? motion.spring
        : motion.ease
    const run = []
    if (fading) {
      run.push(
        Animated.timing(opacity, {
          toValue: visible ? 1 : 0,
          duration: fadeDuration,
          easing: sonner ? sonnerEase : motion.ease,
          isInteraction: false,
          useNativeDriver: native && nativeMotionDriver,
        })
      )
    } else opacity.setValue(1)
    if (reduce) offset.setValue(0)
    else
      run.push(
        drawer
          ? drawerSpring(offset, destination, 0, native)
          : Animated.timing(offset, {
              toValue: destination,
              duration: travelDuration,
              easing,
              isInteraction: false,
              useNativeDriver: native && nativeMotionDriver,
            })
      )
    const transition = Animated.parallel(run)
    transition.start(({ finished }) => {
      if (finished && !visible) finish.current()
    })
    return () => transition.stop()
  }, [visible, ready, kind, distance, reduce, opacity, offset, native])
  return { opacity, offset, reduce }
}

export type DrawerStops = {
  value: number
  points: readonly number[]
  onChange: (extent: number) => void
}

export function useDrawerDrag(
  enabled: boolean,
  horizontal: boolean,
  sign: number,
  extent: number,
  stops: DrawerStops | undefined,
  dismiss: () => void
) {
  const reduce = useReducedMotion()
  const [drag] = useState(() => new Animated.Value(0))
  const [height] = useState(() => new Animated.Value(stops?.value ?? 0))
  const origin = useRef(0)
  const initialDrag = useRef(0)
  const dragging = useRef(false)
  const releaseVelocity = useRef(0)
  const value = stops?.value
  function settleHeight(next: number, velocity: number) {
    if (reduce) height.setValue(next)
    else drawerSpring(height, next, velocity, false).start()
  }
  useLayoutEffect(() => {
    if (value === undefined || dragging.current) return
    settleHeight(value, releaseVelocity.current)
    releaseVelocity.current = 0
    return () => height.stopAnimation()
  }, [value, reduce, height])
  const state = useRef({
    enabled,
    horizontal,
    sign,
    extent,
    stops,
    dismiss,
    reduce,
  })
  state.current = { enabled, horizontal, sign, extent, stops, dismiss, reduce }
  const responder = useMemo(() => {
    if (!enabled) return undefined
    function travel(dx: number, dy: number) {
      return (state.current.horizontal ? dx : dy) * state.current.sign
    }
    function reset(velocity = 0) {
      dragging.current = false
      if (state.current.reduce) drag.setValue(0)
      else
        drawerSpring(
          drag,
          0,
          velocity * state.current.sign,
          !state.current.stops
        ).start()
    }
    return PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => {
        const main = Math.abs(travel(g.dx, g.dy))
        const cross = Math.abs(state.current.horizontal ? g.dy : g.dx)
        return state.current.enabled && main > physics.mouseSlop && main > cross
      },
      onPanResponderGrant: () => {
        dragging.current = true
        origin.current = state.current.stops?.value ?? state.current.extent
        if (state.current.stops)
          height.stopAnimation((v) => {
            if (dragging.current) origin.current = v
          })
        initialDrag.current = 0
        drag.stopAnimation((v) => {
          if (dragging.current) initialDrag.current = v * state.current.sign
        })
      },
      onPanResponderMove: (_, g) => {
        const delta = initialDrag.current + travel(g.dx, g.dy)
        const { stops, sign } = state.current
        if (stops) {
          const max = Math.max(...stops.points)
          const proposed = Math.max(0, origin.current - delta)
          height.setValue(Math.min(max, proposed))
        } else {
          drag.setValue(
            sign *
              (delta >= 0
                ? delta
                : -rubberBand(
                    -delta,
                    physics.rubberBandDimension ?? state.current.extent,
                    physics.rubberBand
                  ))
          )
        }
      },
      onPanResponderRelease: (_, g) => {
        const { stops, dismiss } = state.current
        const velocity = travel(g.vx, g.vy)
        const available = Math.max(
          0,
          origin.current - initialDrag.current - travel(g.dx, g.dy)
        )
        const projected =
          available -
          (Math.abs(velocity) >= physics.minFlingVelocity
            ? projectDistance(velocity, physics.projectionRate)
            : 0)
        const candidates = [0, ...(stops?.points ?? [origin.current])]
        const target = candidates.reduce((best, point) =>
          Math.abs(point - projected) < Math.abs(best - projected)
            ? point
            : best
        )
        dragging.current = false
        if (!target) {
          dismiss()
          return
        }
        if (stops && target !== stops.value) {
          releaseVelocity.current = -velocity
          stops.onChange(target)
        } else if (stops) {
          if (state.current.reduce) height.setValue(target)
          else drawerSpring(height, target, -velocity, false).start()
        } else reset(velocity)
      },
      onPanResponderTerminate: () => {
        reset()
        if (state.current.stops) {
          if (state.current.reduce) height.setValue(state.current.stops.value)
          else drawerSpring(height, state.current.stops.value, 0, false).start()
        }
      },
    })
  }, [enabled, drag, height])
  return { drag, height, handlers: responder?.panHandlers }
}
