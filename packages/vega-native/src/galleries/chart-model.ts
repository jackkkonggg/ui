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
  dateAxis?: boolean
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

export function axisInsets(
  variant: string,
  kind: PlotProps["kind"],
  dateAxis = false
) {
  if (dateAxis) {
    const margin = kind === "area" ? 5 : 12
    return { left: margin, right: margin }
  }
  if (variant === "negative" || variant === "grouped")
    return { left: 5, right: 5 }
  if (variant === "interactive") {
    const inset = kind === "bar" ? 12 : 24
    return { left: inset, right: inset }
  }
  return { left: variant === "axes" ? 42 : 16, right: 16 }
}

// Widths of abbreviated months (including the space) and proportional digits
// in the catalog's 12pt Onest face. The axis lays out labels before painting SVG.
const monthWidths: Record<string, number> = {
  Jan: 23.7,
  Feb: 24.5,
  Mar: 24.7,
  Apr: 22.9,
  May: 27.4,
  Jun: 23.9,
  Jul: 19.4,
  Aug: 25.3,
  Sep: 25.1,
  Oct: 23.3,
  Nov: 25.6,
  Dec: 25.3,
}
const digitWidths = [8, 4.4, 6.8, 7.2, 7.6, 7.4, 7.5, 6.1, 7.5, 7.4]

export function dateLabelWidth(label: string) {
  const [month, day] = label.split(" ")
  if (!monthWidths[month] || !/^\d{1,2}$/.test(day)) return label.length * 6
  return [...day].reduce(
    (width, digit) => width + digitWidths[Number(digit)],
    monthWidths[month]
  )
}

export function dateAxisMax(max: number) {
  // Four equal intervals, each rounded up to the next 5% of a power of ten.
  const interval = max / 4
  const unit = 10 ** Math.floor(Math.log10(interval)) / 2
  return 4 * Math.ceil(interval / unit) * unit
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
  const { left, right } = axisInsets(variant, kind, p.dateAxis)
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
