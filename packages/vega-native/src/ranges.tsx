import React, { useRef, useState } from "react"
import { controlHeights } from "@jackkkonggg/vega-tokens"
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
import {
  Animated,
  Easing,
  View,
  type GestureResponderEvent,
} from "react-native"

import { controlHeight } from "./controls"
import { useDirection } from "./direction"
import { useFieldControl } from "./field"
import { focusControl, hoverEvents, macCursor, vegaFocusProps } from "./focus"
import { usePalette } from "./foundations"
import { keyboardProps, pressFocuses } from "./keys"
import { motion, useMotionValue } from "./motion"
import { useControlRadii } from "./radius"

const hitSize = controlHeight(controlHeights.default)
const thumbInset = (hitSize - 16) / 2
const trackInset = (hitSize - 6) / 2

/**
 * The shared Slider contract, plus native extras: `height` sizes a vertical slider. A visible label composes around it
 * in a `Field`, which names its thumbs, as on web.
 */
type SliderProps<Value extends SliderValue> = SliderContract<Value> & {
  height?: number
}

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
  pointerFocused,
  clearPointerFocus,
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
  pointerFocused: boolean
  clearPointerFocus: () => void
  /** Handles a slider key. Accessibility increments arrive as ArrowUp and ArrowDown. */
  onKey: (key: string, shift: boolean) => void
  /** Commits what the keys changed, on key-up or after an accessibility increment. */
  onKeyCommit: () => void
}) {
  const radii = useControlRadii()
  const p = usePalette(),
    [focus, setFocus] = useState(false),
    [hover, setHover] = useState(false)
  const halo = useMotionValue(
    disabled ? 0 : focus && !pointerFocused ? 1 : hover || dragging ? 0.5 : 0,
    motion.snap,
    Easing.linear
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
      onBlur={() => {
        setFocus(false)
        clearPointerFocus()
      }}
      {...hoverEvents(
        () => setHover(true),
        () => setHover(false)
      )}
      pointerEvents="box-only"
      style={{
        position: "absolute",
        ...(vertical
          ? { left: thumbInset, top: position }
          : { top: thumbInset, left: position }),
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
          borderRadius: radii.sm ? radii.sm + 4 : 0,
          backgroundColor: p.ring,
          opacity: halo,
        }}
      />
      <View
        pointerEvents="none"
        style={{
          flex: 1,
          borderRadius: radii.sm,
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
  const radii = useControlRadii()
  const p = usePalette(),
    direction = useDirection(),
    [length, setLength] = useState(0),
    // A range input keeps its pointer focus style through arrow presses until focus leaves.
    [pointerThumb, setPointerThumb] = useState<number | null>(null),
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
  const field = useFieldControl(props.id, {
    disabled,
    activate: () => focusControl(thumbs.current[0] ?? null),
  })
  const label = props["aria-label"] ?? field.label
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
  function offset(value: number, extent = travel) {
    const progress = (value - min) / (max - min || 1)
    return extent * (vertical ? 1 - progress : progress)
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
        if (pressFocuses) {
          setPointerThumb(nearest)
          focusControl(thumbs.current[nearest])
        }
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
  const first = offset(values.length > 1 ? values[0] : min, length),
    last = offset(values.at(-1) ?? min, length),
    from = Math.min(first, last),
    span = Math.abs(last - first)
  const name = (i: number) =>
    props.thumbLabels?.[i] ??
    (label && values.length > 1 ? label + " " + (i + 1) : label)
  return (
    <View style={{ gap: 4, ...(vertical ? { width: hitSize } : {}) }}>
      <View
        onLayout={(e) =>
          setLength(
            vertical ? e.nativeEvent.layout.height : e.nativeEvent.layout.width
          )
        }
        style={{
          ...(vertical
            ? { height: props.height ?? 160, width: hitSize }
            : { height: hitSize }),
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
                ? { top: 0, bottom: 0, width: 6, left: trackInset }
                : { left: 0, right: 0, height: 6, top: trackInset }),
              backgroundColor: p.muted,
              borderRadius: radii.sm,
            }}
          >
            <View
              style={{
                position: "absolute",
                ...(vertical
                  ? { top: from, height: span, width: 6 }
                  : { left: from, width: span, height: 6 }),
                backgroundColor: p.primary,
                borderRadius: radii.sm,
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
            pointerFocused={pointerThumb === i}
            clearPointerFocus={() =>
              setPointerThumb((current) => (current === i ? null : current))
            }
            onKey={(k, shift) => key(i, k, shift)}
            onKeyCommit={commitKey}
          />
        ))}
      </View>
    </View>
  )
}
