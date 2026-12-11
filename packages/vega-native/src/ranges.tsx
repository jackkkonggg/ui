import React, { useRef, useState } from "react"
import { radii } from "@jackkkonggg/vega-tokens"
import { clamp, scrubTo, stepValue } from "@ui-sdk/core/number"
import {
  Animated,
  Easing,
  View,
  type GestureResponderEvent,
  type ViewStyle,
} from "react-native"

import {
  hoverEvents,
  macCursor,
  macFocusOutline,
  macKeys,
  vegaFocusProps,
} from "./focus"
import { Text, usePalette } from "./foundations"
import { motion, useMotionValue } from "./motion"

type RangeProps = {
  label: string
  value: number
  onValueChange: (n: number) => void
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  hideLabel?: boolean
}
function useRange({
  label,
  value,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  disabled,
}: RangeProps) {
  const range = { min, max: Math.max(min, max), step: step > 0 ? step : 1 },
    now = clamp(value, range.min, range.max)
  const update = (n: number) => {
    if (!disabled) onValueChange(scrubTo(n, range).value)
  }
  const move = (dir: number) => update(stepValue(now, dir, range))
  return {
    now,
    range,
    update,
    props: {
      ...vegaFocusProps,
      focusable: !disabled,
      accessible: true,
      accessibilityRole: "adjustable" as const,
      accessibilityLabel: label,
      accessibilityState: { disabled: !!disabled },
      accessibilityValue: { min, max: range.max, now },
      accessibilityActions: [{ name: "increment" }, { name: "decrement" }],
      onAccessibilityAction: (e: { nativeEvent: { actionName: string } }) => {
        if (e.nativeEvent.actionName === "increment") move(1)
        if (e.nativeEvent.actionName === "decrement") move(-1)
      },
      ...macKeys(
        ["ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp", "Home", "End"],
        (key) =>
          key === "Home"
            ? update(min)
            : key === "End"
              ? update(max)
              : move(key === "ArrowLeft" || key === "ArrowDown" ? -1 : 1)
      ),
    },
  }
}
type SliderProps = Omit<RangeProps, "value" | "onValueChange"> & {
  orientation?: "horizontal" | "vertical"
  height?: number
  thumbLabels?: readonly string[]
} & (
    | { value: number; onValueChange: (value: number) => void }
    | { value: readonly number[]; onValueChange: (values: number[]) => void }
  )

function singleThumb(
  props: SliderProps
): props is Extract<SliderProps, { value: number }> {
  return typeof props.value === "number"
}
const thumbEase = Easing.bezier(0.4, 0, 0.2, 1)

function SliderThumb({
  range,
  position,
  vertical,
  gestures,
  dragging,
}: {
  range: RangeProps
  position: number
  vertical: boolean
  gestures: ReturnType<typeof sliderGestures>
  dragging: boolean
}) {
  const p = usePalette(),
    [focus, setFocus] = useState(false),
    [hover, setHover] = useState(false)
  const { props } = useRange(range)
  const halo = useMotionValue(
    Number(!range.disabled && (focus || hover || dragging)),
    motion.snap,
    thumbEase
  )
  return (
    <View
      {...props}
      {...gestures}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
      {...hoverEvents(
        () => setHover(true),
        () => setHover(false)
      )}
      pointerEvents="box-only"
      style={{
        position: "absolute",
        ...(vertical
          ? { left: 10, top: position }
          : { top: 10, left: position }),
        width: 16,
        height: 16,
        zIndex: focus || dragging ? 2 : 1,
      }}
    >
      <Animated.View
        pointerEvents="none"
        style={{
          position: "absolute",
          inset: -4,
          borderRadius: 12,
          backgroundColor: p.ring,
          opacity: halo.interpolate({
            inputRange: [0, 1],
            outputRange: [0, 0.5],
          }),
          transform: [
            {
              scale: halo.interpolate({
                inputRange: [0, 1],
                outputRange: [2 / 3, 1],
              }),
            },
          ],
        }}
      />
      <View
        pointerEvents="none"
        style={{
          flex: 1,
          borderRadius: 8,
          borderWidth: 1,
          borderColor: p.primary,
          backgroundColor: "#ffffff",
        }}
      />
    </View>
  )
}
function sliderGestures(
  disabled: boolean,
  grant: (event: GestureResponderEvent) => void,
  move: (event: GestureResponderEvent) => void,
  release: () => void
) {
  return {
    onStartShouldSetResponder: () => !disabled,
    onResponderGrant: grant,
    onResponderMove: move,
    onResponderRelease: release,
    onResponderTerminate: release,
  }
}
export function Slider(
  props: Extract<SliderProps, { value: number }>
): React.JSX.Element
export function Slider(
  props: Extract<SliderProps, { value: readonly number[] }>
): React.JSX.Element
export function Slider(props: SliderProps) {
  const p = usePalette(),
    [length, setLength] = useState(0),
    [dragged, setDragged] = useState<number | null>(null),
    drag = useRef({ index: 0, origin: 0 }),
    vertical = props.orientation === "vertical",
    min = props.min ?? 0,
    max = Math.max(min, props.max ?? 100),
    step = props.step && props.step > 0 ? props.step : 1,
    values = (
      typeof props.value === "number" ? [props.value] : props.value
    ).map((n) => clamp(n, min, max)),
    travel = Math.max(0, length - 16)
  function update(index: number, number: number) {
    const next = clamp(
      scrubTo(number, { min, max, step }).value,
      values[index - 1] ?? min,
      values[index + 1] ?? max
    )
    if (props.disabled || next === values[index]) return
    if (singleThumb(props)) {
      props.onValueChange(next)
      return
    }
    const updated = [...values]
    updated[index] = next
    props.onValueChange(updated)
  }
  function offset(value: number) {
    const progress = (value - min) / (max - min || 1)
    return travel * (vertical ? 1 - progress : progress)
  }
  const point = (e: GestureResponderEvent) =>
    vertical ? e.nativeEvent.pageY : e.nativeEvent.pageX
  const local = (e: GestureResponderEvent) =>
    vertical ? e.nativeEvent.locationY : e.nativeEvent.locationX
  function move(e: GestureResponderEvent) {
    if (!travel || !values.length) return
    const progress = (point(e) - drag.current.origin - 8) / travel
    update(
      drag.current.index,
      min + (vertical ? 1 - progress : progress) * (max - min)
    )
  }
  function gestures(index?: number) {
    return sliderGestures(
      !!props.disabled,
      (e) => {
        if (!values.length) return
        const start =
          local(e) + (index === undefined ? 0 : offset(values[index]))
        const nearest =
          index ??
          values.reduce(
            (best, n, i) =>
              Math.abs(start - 8 - offset(n)) <
              Math.abs(start - 8 - offset(values[best]))
                ? i
                : best,
            0
          )
        drag.current = { index: nearest, origin: point(e) - start }
        setDragged(nearest)
        if (index === undefined) move(e)
      },
      move,
      () => setDragged(null)
    )
  }
  const first = offset(values.length > 1 ? values[0] : min),
    last = offset(values.at(-1) ?? min),
    from = Math.min(first, last),
    span = Math.abs(last - first)
  return (
    <View style={{ gap: 4, ...(vertical ? { width: 36 } : {}) }}>
      {!props.hideLabel && (
        <Text type="label-strong">
          {props.label} · {values.join(", ")}
        </Text>
      )}
      <View
        onLayout={(e) =>
          setLength(
            vertical ? e.nativeEvent.layout.height : e.nativeEvent.layout.width
          )
        }
        style={{
          ...(vertical
            ? { height: props.height ?? 160, width: 36 }
            : { height: 36 }),
          ...macCursor(props.disabled ? "default" : "pointer"),
          opacity: props.disabled ? 0.5 : 1,
        }}
      >
        <View
          accessible={false}
          pointerEvents="box-only"
          {...gestures()}
          style={{ position: "absolute", left: 0, top: 0, bottom: 0, right: 0 }}
        >
          <View
            style={{
              position: "absolute",
              ...(vertical
                ? { top: 8, bottom: 8, width: 6, left: 15 }
                : { left: 8, right: 8, height: 6, top: 15 }),
              backgroundColor: p.muted,
              borderRadius: 3,
            }}
          >
            <View
              style={{
                position: "absolute",
                ...(vertical
                  ? { top: from, height: span, width: 6 }
                  : { left: from, width: span, height: 6 }),
                backgroundColor: p.primary,
                borderRadius: 3,
              }}
            />
          </View>
        </View>
        {values.map((value, i) => (
          <SliderThumb
            key={i}
            range={{
              value,
              label:
                props.thumbLabels?.[i] ??
                (values.length === 1
                  ? props.label
                  : props.label + " " + (i + 1)),
              min: values[i - 1] ?? min,
              max: values[i + 1] ?? max,
              step,
              disabled: props.disabled,
              onValueChange: (n) => update(i, n),
            }}
            position={offset(value)}
            vertical={vertical}
            gestures={gestures(i)}
            dragging={dragged === i}
          />
        ))}
      </View>
    </View>
  )
}
export function Resizable({
  first,
  orientation = "horizontal",
  initialSize = 50,
  withHandle = true,
  style,
  second,
  label = "Resize panels",
}: {
  orientation?: "horizontal" | "vertical"
  initialSize?: number
  withHandle?: boolean
  style?: ViewStyle
  first: React.ReactNode
  second: React.ReactNode
  label?: string
}) {
  const p = usePalette(),
    [ratio, setRatio] = useState(() => clamp(initialSize, 15, 85)),
    [width, size] = useState(0),
    [focused, focus] = useState(false),
    [hovered, setHovered] = useState(false),
    [dragging, setDragging] = useState(false),
    start = useRef({ x: 0, value: 50 })
  const { props, update } = useRange({
    label,
    value: ratio,
    onValueChange: setRatio,
    min: 15,
    max: 85,
    step: 1,
  })
  const tint = useMotionValue(Number(hovered || dragging), motion.snap)
  const backgroundColor = tint.interpolate({
    inputRange: [0, 1],
    outputRange: [p.border, p["muted-foreground"]],
  })
  const vertical = orientation === "vertical"
  return (
    <View
      onLayout={(e) =>
        size(
          vertical ? e.nativeEvent.layout.height : e.nativeEvent.layout.width
        )
      }
      style={{
        minHeight: 130,
        flexDirection: vertical ? "column" : "row",
        borderWidth: 1,
        borderColor: p.border,
        borderRadius: radii.md,
        overflow: "hidden",
        ...style,
      }}
    >
      <View
        style={{ flex: ratio, minWidth: 0, minHeight: 0, overflow: "hidden" }}
      >
        {first}
      </View>
      <Animated.View
        {...props}
        hitSlop={{ top: 6, left: 6, bottom: 6, right: 6 }}
        onFocus={() => focus(true)}
        onBlur={() => focus(false)}
        {...hoverEvents(
          () => setHovered(true),
          () => setHovered(false)
        )}
        onResponderRelease={() => setDragging(false)}
        onResponderTerminate={() => setDragging(false)}
        onStartShouldSetResponder={() => true}
        onResponderGrant={(e) => {
          setDragging(true)
          start.current = {
            x: vertical ? e.nativeEvent.pageY : e.nativeEvent.pageX,
            value: ratio,
          }
        }}
        onResponderMove={(e) => {
          if (width > 20)
            update(
              start.current.value +
                (((vertical ? e.nativeEvent.pageY : e.nativeEvent.pageX) -
                  start.current.x) *
                  100) /
                  (width - 1)
            )
        }}
        style={[
          {
            ...macCursor(vertical ? "row-resize" : "col-resize"),
            ...(vertical ? { height: 1 } : { width: 1 }),
            zIndex: 1,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor,
          },
          macFocusOutline(focused, p.ring),
        ]}
      >
        {withHandle && (
          <Animated.View
            pointerEvents="none"
            style={{
              width: vertical ? 24 : 4,
              height: vertical ? 4 : 24,
              borderRadius: 2,
              backgroundColor,
            }}
          />
        )}
      </Animated.View>
      <View
        style={{
          flex: 100 - ratio,
          minWidth: 0,
          minHeight: 0,
          overflow: "hidden",
        }}
      >
        {second}
      </View>
    </View>
  )
}
