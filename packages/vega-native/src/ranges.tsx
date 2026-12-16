import React, { useRef, useState } from "react"
import { radii } from "@jackkkonggg/vega-tokens"
import {
  panelConstraints,
  resizableKey,
  resizableKeys,
} from "@jackkkonggg/vega-ui/resizable"
import {
  moveThumb,
  normalizeSliderValues,
  sliderKey,
  sliderKeys,
  sliderRange,
  thumbBounds,
  type SliderProps as SliderContract,
  type SliderValue,
} from "@jackkkonggg/vega-ui/slider"
import { clamp, scrubTo, stepValue } from "@ui-sdk/core/number"
import {
  Animated,
  Easing,
  Platform,
  View,
  type GestureResponderEvent,
  type ViewStyle,
} from "react-native"

import { useDirection } from "./direction"
import {
  focusControl,
  hoverEvents,
  macCursor,
  macFocusOutline,
  vegaFocusProps,
} from "./focus"
import { Text, usePalette } from "./foundations"
import { keyboardProps } from "./keys"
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
      ...keyboardProps(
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
/**
 * The shared Slider contract, plus native-only extras: `label` draws a visible label with the values (unless
 * `hideLabel`) and names the thumbs when there's no `aria-label`; `height` sizes a vertical slider.
 */
type SliderProps<Value extends SliderValue> = SliderContract<Value> & {
  label?: string
  hideLabel?: boolean
  height?: number
}

const thumbEase = Easing.bezier(0.4, 0, 0.2, 1)

function SliderThumb({
  ref,
  label,
  value,
  bounds,
  disabled,
  position,
  vertical,
  gestures,
  dragging,
  onKey,
  onKeyCommit,
}: {
  ref: React.Ref<View>
  label: string | undefined
  value: number
  bounds: { lower: number; upper: number }
  disabled: boolean
  position: number
  vertical: boolean
  gestures: ReturnType<typeof sliderGestures>
  dragging: boolean
  /** Handles a slider key. Accessibility increments arrive as ArrowUp and ArrowDown. */
  onKey: (key: string, shift: boolean) => void
  /** Commits what the keys changed, on key-up or after an accessibility increment. */
  onKeyCommit: () => void
}) {
  const p = usePalette(),
    [focus, setFocus] = useState(false),
    [hover, setHover] = useState(false)
  const halo = useMotionValue(
    Number(!disabled && (focus || hover || dragging)),
    motion.snap,
    thumbEase
  )
  return (
    <View
      ref={ref}
      {...vegaFocusProps}
      focusable={!disabled}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      accessibilityValue={{ min: bounds.lower, max: bounds.upper, now: value }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(e) => {
        if (e.nativeEvent.actionName === "increment") onKey("ArrowUp", false)
        if (e.nativeEvent.actionName === "decrement") onKey("ArrowDown", false)
        onKeyCommit()
      }}
      {...keyboardProps([...sliderKeys], onKey, {
        withShift: arrowKeys,
        onKeyUp: onKeyCommit,
      })}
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
const arrowKeys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]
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
/**
 * Keys follow the shared Slider model: every arrow steps, Page Up, Page Down and Shift with an arrow move a large step,
 * Home and End go as far as the neighbouring thumbs allow, and right-to-left swaps Left and Right on a horizontal
 * slider. A key commits on key-up, so a held key commits once, and a drag commits on release, as on web.
 */
export function Slider<Value extends SliderValue = number>(
  props: SliderProps<Value>
) {
  const p = usePalette(),
    direction = useDirection(),
    [length, setLength] = useState(0),
    [dragged, setDragged] = useState<number | null>(null),
    [own, setOwn] = useState<Value | undefined>(props.defaultValue),
    drag = useRef({ index: 0, origin: 0, start: [] as readonly number[] }),
    keyStart = useRef<readonly number[] | null>(null),
    thumbs = useRef<(View | null)[]>([]),
    vertical = props.orientation === "vertical",
    disabled = !!props.disabled,
    range = sliderRange(props),
    { min, max } = range,
    current = props.value ?? own ?? min,
    single = typeof current === "number",
    values = normalizeSliderValues(
      typeof current === "number" ? [current] : current,
      range
    ),
    latest = useRef<readonly number[]>(values),
    travel = Math.max(0, length - 16)
  latest.current = values
  function emit(next: readonly number[]) {
    latest.current = next
    const shaped = (single ? next[0] : [...next]) as Value
    if (props.value === undefined) setOwn(shaped)
    props.onValueChange?.(shaped)
  }
  /** Commits the values when they differ from where the drag or key press started. */
  function commitFrom(start: readonly number[]) {
    if (
      props.onValueCommit &&
      start.some((value, i) => value !== latest.current[i])
    )
      props.onValueCommit(
        (single ? latest.current[0] : [...latest.current]) as Value
      )
  }
  function commitKey() {
    if (keyStart.current) commitFrom(keyStart.current)
    keyStart.current = null
  }
  function update(index: number, number: number) {
    if (disabled) return
    const next = moveThumb(latest.current, index, number, range)
    if (next !== latest.current) emit(next)
  }
  function key(index: number, key: string, shift: boolean) {
    if (disabled) return
    const next = sliderKey(latest.current, index, key, range, {
      shift,
      direction,
      orientation: props.orientation,
    })
    if (!next || next === latest.current) return
    keyStart.current ??= latest.current
    emit(next)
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
      disabled,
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
        drag.current = {
          index: nearest,
          origin: point(e) - start,
          start: latest.current,
        }
        // Pressing a thumb or the track focuses the thumb that moves, as on web, so the keys work after a click.
        if (Platform.OS === "macos") focusControl(thumbs.current[nearest])
        setDragged(nearest)
        if (index === undefined) move(e)
      },
      move,
      () => {
        setDragged(null)
        commitFrom(drag.current.start)
      }
    )
  }
  const first = offset(values.length > 1 ? values[0] : min),
    last = offset(values.at(-1) ?? min),
    from = Math.min(first, last),
    span = Math.abs(last - first)
  const name = (i: number) =>
    props.thumbLabels?.[i] ??
    props["aria-label"] ??
    (props.label && values.length > 1
      ? props.label + " " + (i + 1)
      : props.label)
  return (
    <View style={{ gap: 4, ...(vertical ? { width: 36 } : {}) }}>
      {props.label && !props.hideLabel && (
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
          ...macCursor(disabled ? "default" : "pointer"),
          opacity: disabled ? 0.5 : 1,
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
            ref={(view) => {
              thumbs.current[i] = view
            }}
            label={name(i)}
            value={value}
            bounds={thumbBounds(values, i, range)}
            disabled={disabled}
            position={offset(value)}
            vertical={vertical}
            gestures={gestures(i)}
            dragging={dragged === i}
            onKey={(k, shift) => key(i, k, shift)}
            onKeyCommit={commitKey}
          />
        ))}
      </View>
    </View>
  )
}
/** Native Resizable's two panels each keep between 15% and 85% of the group. */
const resizablePanels = [
  panelConstraints({ minSize: 15, maxSize: 85 }),
  panelConstraints({ minSize: 15, maxSize: 85 }),
]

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
  const direction = useDirection()
  // Keys follow the shared Resizable model, as on web: arrows on the axis only, Shift for a large step, right-to-left
  // swapping Left and Right, and Home and End to the first panel's limits.
  const keys = keyboardProps(
    [...resizableKeys(orientation)],
    (key, shift) => {
      const next = resizableKey(
        [ratio, 100 - ratio],
        resizablePanels,
        0,
        key,
        {},
        { orientation, direction, shift }
      )
      if (next) setRatio(next[0])
    },
    { withShift: ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"] }
  )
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
        {...keys}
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
