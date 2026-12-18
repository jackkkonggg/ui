import React from "react"
import {
  Circle,
  ClipPath,
  Defs,
  G,
  Line,
  LinearGradient,
  Stop,
  Text,
} from "react-native-svg"

import {
  axisInsets,
  dateAxisMax,
  dateLabelWidth,
  isHorizontal,
  shortLabel,
  total,
  type PlotProps,
} from "./chart-model"
import { ChartClip, CurveSeries, GrowingBar } from "./chart-motion"

export function Cartesian(p: PlotProps) {
  const {
    data,
    series,
    width,
    height,
    colors,
    ink,
    grid,
    muted,
    surface,
    kind,
    variant,
    selected,
  } = p
  const n = data.length
  const bar = kind === "bar" || kind === "tooltip"
  const grouped = kind === "bar" && variant === "grouped"
  const interactiveBar = kind === "bar" && variant === "interactive"
  const dateTicks = interactiveBar || p.dateAxis
  const horizontal = isHorizontal(p)
  const expanded = variant === "stacked-expand"
  const gradient =
    kind === "area" && (variant === "gradient" || variant === "interactive")
  const gradientOpacity = variant === "interactive" ? 0.6 : 0.4
  const stacked = kind === "area" || kind === "tooltip" || variant === "stacked"
  const bottom =
    height -
    (p.showXAxis === false || variant === "negative"
      ? 5
      : horizontal
        ? 12
        : grouped || (p.dateAxis && kind === "area")
          ? 35
          : dateTicks
            ? 30
            : 28)
  const { left, right } = horizontal
    ? { left: variant === "label-custom" ? 8 : 66, right: 16 }
    : axisInsets(variant, kind, p.dateAxis)
  const top =
    dateTicks && kind !== "area"
      ? 0
      : variant.startsWith("label")
        ? 21
        : grouped || p.dateAxis
          ? 5
          : 7
  const span = Math.max(
    1,
    width - left - (horizontal && variant === "label-custom" ? 38 : right)
  )
  const step = span / (bar ? n : Math.max(n - 1, 1))
  const x = (i: number) => left + step * (i + (bar ? 0.5 : 0))
  const values = data.flatMap((row) =>
    series.map((s) => row.values[s.key] ?? 0)
  )
  const max = expanded
    ? 1
    : Math.max(
        1,
        ...values,
        ...(stacked ? data.map((row) => total(row, series)) : [])
      )
  const axisStep = 10 ** Math.floor(Math.log10(Math.max(1, max)) - 0.3)
  const upper = expanded
    ? 1
    : p.valueMax == null
      ? p.dateAxis
        ? dateAxisMax(max)
        : Math.ceil(max / axisStep) * axisStep
      : Math.max(max, p.valueMax)
  const min = Math.floor(Math.min(0, ...values) / axisStep) * axisStep
  const y = (v: number) => bottom - ((v - min) / (upper - min)) * (bottom - top)
  const font = { fill: muted, fontSize: 12, fontFamily: "Onest" }
  const ticks = [0, 1, 2, 3, 4]
  const labelEvery = Math.max(
    1,
    Math.ceil(
      n / Math.max(2, Math.floor(span / (variant === "interactive" ? 60 : 48)))
    )
  )
  const tickPositions = new Map<number, number>()
  if (dateTicks && p.showXAxis !== false) {
    // Preserve the last date and work backwards with the web axis's 32pt gap.
    let edge = width
    for (let i = n - 1; i >= 0; i--) {
      const label = shortLabel(data[i].label)
      const halfWidth = p.dateAxis
        ? dateLabelWidth(label) / 2
        : label.length * 3
      const center = i === n - 1 ? Math.min(x(i), width - halfWidth) : x(i)
      if (center + halfWidth <= edge && center >= halfWidth) {
        tickPositions.set(i, center)
        edge = center - halfWidth - 32
      }
    }
  }
  const seriesColor = (i: number) =>
    series[i]?.color ?? colors[i % colors.length]
  const lines = (i: number) =>
    data.map((row, index) => {
      const prior = stacked
        ? series.slice(0, i).reduce((v, s) => v + (row.values[s.key] ?? 0), 0)
        : 0
      const divisor = expanded ? Math.max(1, total(row, series)) : 1
      return {
        x: x(index),
        y: y((prior + (row.values[series[i].key] ?? 0)) / divisor),
        base: y(prior / divisor),
      }
    })
  if (horizontal) {
    const rowHeight = (height - 24) / n
    return (
      <G>
        {data.map((row, i) => {
          const value = row.values[series[0].key] ?? 0
          const fill =
            variant === "mixed" ? colors[i % colors.length] : seriesColor(0)
          const len = Math.max(0, (span * value) / max)
          const cy = 12 + (i + 0.5) * rowHeight
          return (
            <G key={row.label}>
              {variant !== "label-custom" && (
                <Text {...font} x={left - 8} y={cy + 4} textAnchor="end">
                  {variant === "horizontal"
                    ? shortLabel(row.label)
                    : row.label.charAt(0).toUpperCase() + row.label.slice(1)}
                </Text>
              )}
              <GrowingBar
                horizontal
                baseline={left}
                x={left}
                y={cy - rowHeight * 0.32}
                width={len}
                height={rowHeight * 0.64}
                rx={3}
                fill={fill}
                label={
                  variant === "label-custom" && (
                    <G>
                      <Text {...font} x={left + 6} y={cy + 4} fill={surface}>
                        {row.label}
                      </Text>
                      <Text {...font} x={left + len + 6} y={cy + 4} fill={ink}>
                        {String(value)}
                      </Text>
                    </G>
                  )
                }
              />
            </G>
          )
        })}
      </G>
    )
  }
  return (
    <G>
      <Defs>
        {kind === "area" && (
          <ClipPath id="vega-area-reveal">
            <ChartClip x={left - 1} width={span + 2} height={height} />
          </ClipPath>
        )}
        {series.map((s, i) => (
          <LinearGradient
            key={s.key}
            id={"shade" + i}
            x1="0%"
            y1="0%"
            x2="0%"
            y2="100%"
          >
            <Stop
              offset="5%"
              stopColor={seriesColor(i)}
              stopOpacity={0.8 * gradientOpacity}
            />
            <Stop
              offset="95%"
              stopColor={seriesColor(i)}
              stopOpacity={0.1 * gradientOpacity}
            />
          </LinearGradient>
        ))}
      </Defs>
      {p.showGrid !== false &&
        kind !== "tooltip" &&
        ticks.map((t) => {
          const v = min + ((upper - min) * t) / 4
          return (
            <G key={t}>
              <Line
                x1={left}
                x2={width - right}
                y1={y(v)}
                y2={y(v)}
                stroke={grid}
                strokeOpacity={dateTicks ? 0.5 : 1}
              />
              {variant === "axes" && (
                <Text {...font} x={left - 6} y={y(v) + 4} textAnchor="end">
                  {Math.round(v)}
                </Text>
              )}
            </G>
          )
        })}
      {data.map(
        (row, i) =>
          p.showXAxis !== false &&
          variant !== "negative" &&
          (dateTicks ? tickPositions.has(i) : i % labelEvery === 0) && (
            <Text
              key={row.label}
              {...font}
              x={tickPositions.get(i) ?? x(i)}
              y={p.dateAxis ? bottom + 22 : height - (interactiveBar ? 7 : 5)}
              fillOpacity={interactiveBar && !p.dateAxis ? 0.56 : 1}
              textAnchor="middle"
            >
              {kind === "tooltip"
                ? new Date(row.label + "T12:00:00").toLocaleDateString(
                    "en-US",
                    { weekday: "short" }
                  )
                : variant === "active"
                  ? row.label.charAt(0).toUpperCase() + row.label.slice(1)
                  : shortLabel(row.label)}
            </Text>
          )
      )}
      {series.map((s, k) => {
        const pts = lines(k)
        const color = seriesColor(k)
        if (bar)
          return (
            <G key={series.length === 1 ? 0 : s.key}>
              {pts.map((pt, i) => {
                const magnitude = data[i].values[s.key] ?? 0
                const count = stacked ? 1 : series.length
                const groupWidth =
                  step *
                  (variant === "negative" || grouped || interactiveBar
                    ? 0.8
                    : 0.72)
                const gap =
                  grouped && count > 1 ? Math.min(4, groupWidth / count / 2) : 0
                const barWidth = Math.max(
                  0.5,
                  interactiveBar
                    ? Math.floor(groupWidth / count)
                    : (groupWidth - (count - 1) * gap) / count
                )
                const bx =
                  pt.x - groupWidth / 2 + (stacked ? 0 : k * (barWidth + gap))
                const fill =
                  variant === "negative"
                    ? colors[magnitude < 0 ? 1 : 0]
                    : variant === "active"
                      ? colors[i % colors.length]
                      : color
                return (
                  <G key={i}>
                    <GrowingBar
                      baseline={y(0)}
                      x={bx}
                      y={Math.min(pt.y, pt.base)}
                      width={barWidth}
                      height={Math.max(0.5, Math.abs(pt.y - pt.base))}
                      rx={
                        variant === "negative" || variant === "interactive"
                          ? 0
                          : Math.min(
                              p.barRadius ??
                                (variant === "default" || variant === "active"
                                  ? 8
                                  : 4),
                              barWidth * 0.4
                            )
                      }
                      fill={fill}
                      fillOpacity={
                        selected === i && variant === "active" ? 0.8 : 1
                      }
                      strokeDasharray={variant === "active" ? "4 4" : undefined}
                      stroke={
                        selected === i && variant === "active" ? fill : "none"
                      }
                      strokeWidth={2}
                      label={
                        (variant === "label" || variant === "negative") && (
                          <Text
                            {...font}
                            x={pt.x}
                            y={
                              pt.y +
                              (variant === "negative" && magnitude < 0
                                ? 13
                                : -5)
                            }
                            textAnchor="middle"
                            fill={variant === "negative" ? fill : ink}
                          >
                            {variant === "negative" ? data[i].label : magnitude}
                          </Text>
                        )
                      }
                    />
                  </G>
                )
              })}
            </G>
          )
        const curve =
          variant === "step" || variant === "linear"
            ? variant
            : kind === "line" &&
                (variant === "multiple" || variant === "interactive")
              ? "monotone"
              : "natural"
        const drawDots = variant.includes("dots") || variant.startsWith("label")
        return (
          <G
            key={series.length === 1 ? 0 : s.key}
            clipPath={kind === "area" ? "url(#vega-area-reveal)" : undefined}
          >
            <CurveSeries
              color={color}
              curve={curve}
              points={pts}
              area={kind === "area"}
              fill={gradient ? "url(#shade" + k + ")" : color}
              fillOpacity={
                gradient
                  ? 1
                  : variant === "stacked-expand" && s.key === "other"
                    ? 0.1
                    : 0.4
              }
              label={
                variant.startsWith("label")
                  ? (i) => (
                      <Text
                        {...font}
                        x={0}
                        y={-11}
                        textAnchor="middle"
                        fill={ink}
                      >
                        {variant === "label-custom"
                          ? data[i].label.charAt(0).toUpperCase() +
                            data[i].label.slice(1)
                          : data[i].values[s.key]}
                      </Text>
                    )
                  : undefined
              }
              marker={(i) =>
                (drawDots || selected === i) && (
                  <G>
                    {variant === "dots-custom" && (
                      <Line
                        x1={0}
                        x2={0}
                        y1={-8}
                        y2={8}
                        stroke={color}
                        strokeWidth={2}
                      />
                    )}
                    <Circle
                      cx={0}
                      cy={0}
                      r={selected === i ? 6 : variant === "dots-colors" ? 5 : 3}
                      fill={
                        variant === "dots-colors"
                          ? colors[i % colors.length]
                          : variant === "dots-custom"
                            ? surface
                            : color
                      }
                      stroke={
                        variant === "dots-colors"
                          ? colors[i % colors.length]
                          : color
                      }
                      strokeWidth={2}
                    />
                  </G>
                )
              }
            />
          </G>
        )
      })}
    </G>
  )
}
