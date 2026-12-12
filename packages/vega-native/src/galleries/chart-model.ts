import type { ReactNode } from "react"
import {
  curveLinear,
  curveMonotoneX,
  curveNatural,
  curveStep,
  line,
} from "d3-shape"

export type ChartKind =
  | "area"
  | "bar"
  | "line"
  | "pie"
  | "radar"
  | "radial"
  | "tooltip"
export type ChartDatum = {
  label: string
  values: Readonly<Record<string, number>>
}
export type ChartSeries = {
  key: string
  label: string
  color?: string
  icon?: ReactNode
}

export interface ChartProps {
  kind: ChartKind
  data: readonly ChartDatum[]
  series: readonly ChartSeries[]
  label: string
  variant?: string
  showGrid?: boolean
  showXAxis?: boolean
  showTooltip?: boolean
  barRadius?: number
  valueMax?: number
  legend?: boolean
  selectedIndex?: number
  onSelectedIndexChange?: (index: number) => void
  height?: number
  testID?: string
}
export type Point = { x: number; y: number }

export function pointOnCircle(
  cx: number,
  cy: number,
  radius: number,
  angle: number
): Point {
  return { x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius }
}

export function arc(
  cx: number,
  cy: number,
  outer: number,
  inner: number,
  start: number,
  end: number
) {
  const sweep = Math.min(2 * Math.PI - 0.00001, Math.max(0, end - start))
  if (sweep === 0 || outer <= inner) return ""
  const a = pointOnCircle(cx, cy, outer, start)
  const b = pointOnCircle(cx, cy, outer, start + sweep)
  const large = sweep > Math.PI ? 1 : 0
  const move = `M${a.x} ${a.y} A${outer} ${outer} 0 ${large} 1 ${b.x} ${b.y}`
  if (!inner) return move + ` L${cx} ${cy} Z`
  const c = pointOnCircle(cx, cy, inner, start + sweep)
  const d = pointOnCircle(cx, cy, inner, start)
  return (
    move + ` L${c.x} ${c.y} A${inner} ${inner} 0 ${large} 0 ${d.x} ${d.y} Z`
  )
}

const curves = {
  linear: curveLinear,
  monotone: curveMonotoneX,
  natural: curveNatural,
  step: curveStep,
}
export function linePath(points: Point[], curve: keyof typeof curves) {
  return (
    line<Point>()
      .x((p) => p.x)
      .y((p) => p.y)
      .curve(curves[curve])(points) ?? ""
  )
}

export function shortLabel(label: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(label)) {
    return new Date(label + "T12:00:00").toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    })
  }
  return /^[A-Za-z]{3} \d{1,2}$/.test(label) ? label : label.slice(0, 3)
}

export function total(row: ChartDatum, series: readonly ChartSeries[]) {
  return series.reduce((sum, s) => sum + (row.values[s.key] ?? 0), 0)
}

export interface PlotProps {
  kind: ChartKind
  data: readonly ChartDatum[]
  series: readonly ChartSeries[]
  variant: string
  selected: number
  width: number
  height: number
  colors: string[]
  ink: string
  muted: string
  showGrid?: boolean
  showXAxis?: boolean
  barRadius?: number
  valueMax?: number
  grid: string
  surface: string
}

export function isHorizontal(p: Pick<PlotProps, "kind" | "variant">) {
  return (
    p.kind === "bar" &&
    ["horizontal", "mixed", "label-custom"].includes(p.variant)
  )
}

export function polarLayout(
  width: number,
  height: number,
  variant = "",
  kind: ChartKind = "pie"
) {
  const maximum = Math.max(1, Math.min(width, height) / 2 - 5)
  const fixedRadius =
    kind === "radial"
      ? (
          {
            stacked: 110,
            grid: 100,
            label: 110,
            simple: 110,
            text: 90,
            shape: 95,
          } as Record<string, number>
        )[variant]
      : undefined
  const fraction =
    kind === "pie" && (variant === "label" || variant === "label-custom")
      ? 0.68
      : kind === "radar" && variant === "label-custom"
        ? 0.63
        : 0.8

  return {
    cx: width / 2,
    cy: height / 2,
    radius: fixedRadius ? Math.min(fixedRadius, maximum) : maximum * fraction,
  }
}

export function axisInsets(variant: string, kind: PlotProps["kind"]) {
  if (variant === "negative" || variant === "grouped")
    return { left: 5, right: 5 }
  if (variant === "interactive") {
    const inset = kind === "bar" ? 12 : 24
    return { left: inset, right: inset }
  }
  return { left: variant === "axes" ? 42 : 16, right: 16 }
}

export function hitIndex(p: PlotProps, x: number, y: number) {
  const { kind, variant, width, height, data, series } = p
  const n = data.length
  const { cx, cy, radius } = polarLayout(width, height, variant, kind)
  const angle = (Math.atan2(y - cy, x - cx) + 2.5 * Math.PI) % (2 * Math.PI)
  if (kind === "pie") {
    const key =
      series[
        variant === "stacked" &&
        Math.hypot(x - cx, y - cy) > Math.min(radius, 65)
          ? Math.min(1, series.length - 1)
          : 0
      ].key
    const weights = data.map((d) => Math.max(0, d.values[key] ?? 0))
    const pieAngle = (2 * Math.PI - Math.atan2(y - cy, x - cx)) % (2 * Math.PI)
    let target = (pieAngle / (2 * Math.PI)) * weights.reduce((a, b) => a + b, 0)
    const i = weights.findIndex((value) => (target -= value) < 0)
    return i < 0 ? n - 1 : i
  }
  if (kind === "radar") return Math.round((angle / (2 * Math.PI)) * n) % n
  if (kind === "radial")
    return Math.max(
      0,
      Math.min(
        n - 1,
        Math.floor(((Math.hypot(x - cx, y - cy) / radius - 0.23) / 0.77) * n)
      )
    )
  if (isHorizontal(p))
    return Math.max(
      0,
      Math.min(n - 1, Math.floor(((y - 12) / (height - 24)) * n))
    )
  const { left, right } = axisInsets(variant, kind)
  const xRatio = (x - left) / Math.max(1, width - left - right)
  return Math.min(
    n - 1,
    Math.max(
      0,
      kind === "bar" || kind === "tooltip"
        ? Math.floor(xRatio * n)
        : Math.round(xRatio * (n - 1))
    )
  )
}
