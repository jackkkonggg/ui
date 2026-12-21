import React, { useLayoutEffect, useRef } from "react"
import { Animated, type ViewStyle } from "react-native"
import { Circle, G, Path, Rect } from "react-native-svg"

import { motion, useReducedMotion, useMotionValue } from "../motion"
import { keyboardInput } from "../motion-input"
import { arc, linePath, type Point } from "./chart-model"

// A dense bar chart can have hundreds of marks. Sample one clock for all of them.
const painters = new Set<(now: number) => void>()
let nextFrame: number | undefined
function paintFrame(now: number) {
  nextFrame = undefined
  painters.forEach((paint) => paint(now))
  if (painters.size) nextFrame = requestAnimationFrame(paintFrame)
}
function animate(paint: (now: number) => boolean) {
  function step(now: number) {
    if (!paint(now)) painters.delete(step)
  }
  painters.add(step)
  if (nextFrame === undefined) nextFrame = requestAnimationFrame(paintFrame)
  return () => {
    painters.delete(step)
    if (painters.size === 0 && nextFrame !== undefined) {
      cancelAnimationFrame(nextFrame)
      nextFrame = undefined
    }
  }
}

function useGeometry(
  target: number[],
  paint: (values: number[], complete: boolean) => void,
  stride = target.length
) {
  const reduced = useReducedMotion()
  const current = useRef(target)
  const committed = useRef({ target, paint })
  useLayoutEffect(() => {
    committed.current = { target, paint }
  })
  const signature = target.join(",")
  useLayoutEffect(() => {
    const destination = committed.current.target
    let from = current.current.length ? current.current : destination
    // Match the previous series proportionally when a date range changes its point count.
    if (from.length !== destination.length) {
      const previous = from
      const countRatio = previous.length / destination.length
      from = destination.map((_, index) => {
        const previousPoint = Math.floor(
          Math.floor(index / stride) * countRatio
        )
        return previous[previousPoint * stride + (index % stride)]
      })
    }
    function draw(values: number[], done: boolean) {
      current.current = values
      committed.current.paint(values, done)
    }
    if (
      reduced ||
      keyboardInput() ||
      destination.every((v, i) => v === from[i])
    ) {
      draw(destination, true)
      return
    }
    const start = performance.now()
    draw(from, false)
    return animate((now) => {
      const fraction = Math.max(0, Math.min(1, (now - start) / motion.ui))
      const t = motion.ease(fraction)
      draw(
        fraction === 1
          ? destination
          : destination.map((v, i) => from[i] + (v - from[i]) * t),
        fraction === 1
      )
      return fraction < 1
    })
  }, [signature, stride, reduced])
}

type BarProps = React.ComponentProps<typeof Rect> & {
  x: number
  y: number
  width: number
  height: number
  label?: React.ReactNode
}
export function BarMark({ x, y, width, height, label, ...props }: BarProps) {
  const node = useRef<Rect>(null)
  const caption = useRef<React.ComponentRef<typeof G>>(null)
  useGeometry([x, y, width, height], ([x, y, width, height], complete) => {
    node.current?.setNativeProps({ x, y, width, height })
    caption.current?.setNativeProps({ opacity: complete ? 1 : 0 })
  })
  return (
    <G>
      <Rect ref={node} x={x} y={y} width={width} height={height} {...props} />
      {label && <G ref={caption}>{label}</G>}
    </G>
  )
}

type ArcProps = React.ComponentProps<typeof Path> & {
  cx: number
  cy: number
  outer: number
  inner: number
  from: number
  to: number
  label?: React.ReactNode
  activeRing?: boolean
}
export function ArcMark({
  cx,
  cy,
  outer,
  inner,
  from,
  to,
  label,
  activeRing,
  ...props
}: ArcProps) {
  const node = useRef<Path>(null)
  const ring = useRef<Path>(null)
  const caption = useRef<React.ComponentRef<typeof G>>(null)
  const geometry = useRef([from, to])
  function paint(a: number, b: number) {
    node.current?.setNativeProps({
      d: arc(cx, cy, outer, inner, a, b) || "M0 0",
    })
    ring.current?.setNativeProps({
      d: arc(cx, cy, outer + 15, outer + 2, a, b) || "M0 0",
    })
  }
  useGeometry([from, to], paintArc)
  function paintArc(angles: number[], complete: boolean) {
    geometry.current = angles
    paint(angles[0], angles[1])
    caption.current?.setNativeProps({ opacity: complete ? 1 : 0 })
  }
  useLayoutEffect(() => {
    paint(geometry.current[0], geometry.current[1])
  }, [cx, cy, outer, inner, activeRing])
  return (
    <G>
      <Path ref={node} d="M0 0" {...props} />
      {activeRing && <Path ref={ring} d="M0 0" {...props} />}
      {label && <G ref={caption}>{label}</G>}
    </G>
  )
}

type SeriesPoint = Point & { base: number }
type Curve = Parameters<typeof linePath>[1]
function fillPath(points: SeriesPoint[], curve: Curve, edge: string) {
  return (
    edge +
    " " +
    linePath(
      [...points].reverse().map((p) => ({ x: p.x, y: p.base })),
      curve
    ).replace(/^M/, "L") +
    " Z"
  )
}

export function CurveSeries({
  points,
  curve,
  color,
  area,
  fill,
  fillOpacity,
  marker,
  label,
}: {
  points: SeriesPoint[]
  curve: Curve
  color: string
  area: boolean
  fill: string
  fillOpacity: number
  marker: (i: number) => React.ReactNode
  label?: (i: number) => React.ReactNode
}) {
  const edge = useRef<Path>(null)
  const surface = useRef<Path>(null)
  const markers = useRef(new Map<number, React.ComponentRef<typeof G>>())
  const labels = useRef<React.ComponentRef<typeof G>>(null)
  const d = linePath(points, curve)
  const target = points.flatMap((p) => [p.x, p.y, p.base])
  const previous = useRef<number[]>(target)
  useGeometry(
    target,
    (values, complete) => {
      labels.current?.setNativeProps({ opacity: complete ? 1 : 0 })
      previous.current = values
      const shown: SeriesPoint[] = []
      for (let i = 0; i < values.length; i += 3)
        shown.push({ x: values[i], y: values[i + 1], base: values[i + 2] })
      const path = linePath(shown, curve)
      edge.current?.setNativeProps({ d: path })
      if (area)
        surface.current?.setNativeProps({ d: fillPath(shown, curve, path) })
      markers.current.forEach((g, i) => {
        if (shown[i])
          g.setNativeProps({ matrix: [1, 0, 0, 1, shown[i].x, shown[i].y] })
      })
    },
    3
  )
  // A newly hovered dot may mount between two frames, or after the motion completed.
  useLayoutEffect(() => {
    markers.current.forEach((group, i) => {
      const coords = previous.current
      if (coords.length > i * 3)
        group.setNativeProps({
          matrix: [1, 0, 0, 1, coords[i * 3], coords[i * 3 + 1]],
        })
    })
  })
  return (
    <G>
      {area && (
        <Path
          ref={surface}
          d={fillPath(points, curve, d)}
          fill={fill}
          fillOpacity={fillOpacity}
        />
      )}
      <Path
        ref={edge}
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={area ? 1 : 2}
      />
      {points.map((p, i) => {
        const contents = marker(i)
        return (
          contents && (
            <G<unknown>
              key={i}
              transform={`translate(${p.x} ${p.y})`}
              ref={(g) => {
                if (g) markers.current.set(i, g)
                else markers.current.delete(i)
              }}
            >
              {contents}
            </G>
          )
        )
      })}
      {label && (
        <G ref={labels}>
          {points.map((p, i) => (
            <G key={i} transform={`translate(${p.x} ${p.y})`}>
              {label(i)}
            </G>
          ))}
        </G>
      )}
    </G>
  )
}

export function RadarSeries({
  points,
  color,
  fill,
  fillOpacity,
  stroke,
  marker,
}: {
  points: Point[]
  color: string
  fill: string
  fillOpacity: number
  stroke: string
  marker: (i: number) => boolean
}) {
  const node = useRef<Path>(null)
  const dots = useRef(new Map<number, React.ComponentRef<typeof G>>())
  const target = points.flatMap((p) => [p.x, p.y])
  const current = useRef(target)
  useGeometry(
    target,
    (values) => {
      current.current = values
      let path = ""
      for (let i = 0; i < values.length; i += 2)
        path += `${i === 0 ? "M" : "L"}${values[i]} ${values[i + 1]}`
      node.current?.setNativeProps({ d: path + "Z" })
      dots.current.forEach((dot, i) =>
        dot.setNativeProps({
          matrix: [1, 0, 0, 1, values[i * 2], values[i * 2 + 1]],
        })
      )
    },
    2
  )
  useLayoutEffect(() => {
    dots.current.forEach((dot, i) =>
      dot.setNativeProps({
        matrix: [
          1,
          0,
          0,
          1,
          current.current[i * 2],
          current.current[i * 2 + 1],
        ],
      })
    )
  })
  return (
    <G>
      <Path
        ref={node}
        d="M0 0"
        fill={fill}
        fillOpacity={fillOpacity}
        stroke={stroke}
        strokeWidth={2}
      />
      {points.map(
        (_, i) =>
          marker(i) && (
            <G<unknown>
              key={i}
              ref={(g) => {
                if (g) dots.current.set(i, g)
                else dots.current.delete(i)
              }}
            >
              <Circle cx={0} cy={0} r={4} fill={color} />
            </G>
          )
      )}
    </G>
  )
}

export function MovingTooltip({
  x,
  y,
  style,
  children,
}: {
  x: number
  y: number
  style: ViewStyle
  children: React.ReactNode
}) {
  const dx = useMotionValue(x, motion.snap)
  const dy = useMotionValue(y, motion.snap)
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        style,
        {
          position: "absolute",
          left: 0,
          top: 0,
          transform: [{ translateX: dx }, { translateY: dy }],
        },
      ]}
    >
      {children}
    </Animated.View>
  )
}
