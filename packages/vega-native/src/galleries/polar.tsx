import React from "react"
import { Circle, G, Line, Path, Polygon, Text } from "react-native-svg"

import {
  arc,
  pointOnCircle,
  polarLayout,
  shortLabel,
  type PlotProps,
} from "./chart-model"
import { GrowingArc, RadarSeries } from "./chart-motion"

const turn = 2 * Math.PI
const start = -Math.PI / 2

export function Polar(p: PlotProps) {
  const {
    data,
    series,
    width,
    height,
    colors,
    ink,
    muted,
    grid,
    surface,
    kind,
    variant,
    selected,
  } = p
  const { cx, cy, radius: r } = polarLayout(width, height, variant, kind)
  const font = { fill: muted, fontSize: 12, fontFamily: "Onest" }
  const datumColor = (i: number) => colors[i % colors.length]
  const caption = (value: string | number, label: string, y = cy) => (
    <G>
      <Text
        x={cx}
        y={y + 4}
        textAnchor="middle"
        fill={ink}
        fontSize={kind === "radial" && variant !== "stacked" ? 36 : 30}
        fontFamily="Onest"
        fontWeight="700"
      >
        {String(value)}
      </Text>
      <Text {...font} x={cx} y={y + 24} textAnchor="middle">
        {label}
      </Text>
    </G>
  )
  if (kind === "radar") {
    const n = data.length
    const max = Math.max(
      1,
      ...data.flatMap((row) => series.map((s) => row.values[s.key] ?? 0))
    )
    const angle = (i: number) => start + (i / n) * turn
    const pts = (f: (i: number) => number) =>
      data.map((_, i) => pointOnCircle(cx, cy, f(i), angle(i)))
    const polygon = (points: ReturnType<typeof pts>) =>
      points.map((pt) => pt.x + "," + pt.y).join(" ")
    const circular = variant.includes("circle")
    const filledGrid = variant === "grid-fill" || variant === "grid-circle-fill"
    const tickMagnitude = 10 ** Math.floor(Math.log10(max / 4))
    const tickStep = Math.ceil(max / (4 * tickMagnitude)) * tickMagnitude
    const domain = tickStep * 4
    const rings =
      variant === "grid-custom" ? [Math.min(90, r) / r] : [1, 0.75, 0.5, 0.25]
    return (
      <G>
        {variant !== "grid-none" &&
          rings.map((ratio) => {
            const fill = filledGrid ? (series[0].color ?? colors[0]) : "none"
            return circular ? (
              <Circle
                key={ratio}
                cx={cx}
                cy={cy}
                r={r * ratio}
                stroke={grid}
                fill={fill}
                opacity={filledGrid ? 0.2 : 1}
              />
            ) : (
              <Polygon
                key={ratio}
                points={polygon(pts(() => ratio * r))}
                stroke={grid}
                fill={fill}
                opacity={filledGrid ? 0.2 : 1}
              />
            )
          })}
        {data.map((row, i) => {
          const pt = pointOnCircle(cx, cy, r, angle(i)),
            label = pointOnCircle(cx, cy, r + 13, angle(i))
          const anchor =
            Math.abs(label.x - cx) < 4
              ? "middle"
              : label.x < cx
                ? "end"
                : "start"
          return (
            <G key={row.label}>
              {variant !== "grid-none" &&
                !["grid-circle-no-lines", "grid-custom", "lines-only"].includes(
                  variant
                ) && (
                  <Line
                    x1={cx}
                    x2={pt.x}
                    y1={cy}
                    y2={pt.y}
                    stroke={grid}
                    opacity={filledGrid ? 0.2 : 1}
                  />
                )}
              {variant !== "radius" && (
                <Text {...font} x={label.x} y={label.y + 4} textAnchor={anchor}>
                  {variant === "label-custom"
                    ? series.map((s) => row.values[s.key]).join("/")
                    : shortLabel(row.label)}
                </Text>
              )}
              {variant === "label-custom" && (
                <Text
                  {...font}
                  x={label.x}
                  y={label.y + 15}
                  textAnchor={anchor}
                >
                  {row.label}
                </Text>
              )}
            </G>
          )
        })}
        {series.map((s, k) => {
          const points = pts((i) => (r * (data[i].values[s.key] ?? 0)) / domain)
          const color = s.color ?? colors[k % colors.length]
          return (
            <RadarSeries
              key={s.key}
              cx={cx}
              cy={cy}
              points={points}
              color={color}
              fill={variant === "lines-only" ? "none" : color}
              fillOpacity={filledGrid ? 0.5 : k === 0 ? 0.6 : 1}
              stroke={variant === "lines-only" ? color : "none"}
              marker={(i) =>
                [
                  "dots",
                  "grid-none",
                  "grid-circle",
                  "grid-circle-no-lines",
                ].includes(variant) || selected === i
              }
            />
          )
        })}
        {variant === "radius" &&
          [0, 1, 2, 3, 4].map((tick) => {
            const point = pointOnCircle(cx, cy, (tick * r) / 4, -Math.PI / 3)
            return (
              <Text
                key={tick}
                {...font}
                x={point.x}
                y={point.y}
                fill={ink}
                textAnchor="middle"
                transform={`rotate(30 ${point.x} ${point.y})`}
              >
                {tick * tickStep}
              </Text>
            )
          })}
      </G>
    )
  }
  if (kind === "radial") {
    const stacked = variant === "stacked"
    const mid = cy
    if (stacked) {
      const values = series.map((s) => Math.max(0, data[0].values[s.key] ?? 0))
      const sum = values.reduce((a, b) => a + b, 0)
      let a = 0
      return (
        <G>
          {values.map((val, k) => {
            const b = a - (Math.PI * val) / (sum || 1)
            const previous = a
            a = b
            return (
              <GrowingArc
                key={k}
                cx={cx}
                cy={mid}
                outer={r}
                inner={Math.min(80, r * 0.8)}
                from={b}
                to={previous}
                origin={previous}
                fill={series[k].color ?? colors[k % colors.length]}
              />
            )
          })}
          {caption(sum.toLocaleString(), "Visitors", mid - 12)}
        </G>
      )
    }
    const single = variant === "shape" || variant === "text"
    const max = Math.max(
      1,
      ...data.map((row) => row.values[series[0].key] ?? 0)
    )
    const hole = Math.min(r * 0.45, 30)
    const ringWidth = (r - hole) / data.length
    return (
      <G>
        {data.map((row, i) => {
          const v = row.values[series[0].key] ?? 0
          const outer = single ? r : hole + ringWidth * (i + 0.9)
          const inner = single
            ? Math.min(variant === "text" ? 80 : 65, r * 0.9)
            : outer - ringWidth * 0.8
          const sweep = single
            ? (variant === "text" ? 250 : 100) / 360
            : Math.max(0, v / max)
          const from = variant === "label" ? Math.PI / 2 : 0
          const fillSweep = Math.min(
            1,
            sweep * (variant === "label" ? 470 / 360 : 1)
          )
          return (
            <G key={row.label}>
              <Path
                d={arc(cx, mid, outer, inner, from, from + turn)}
                fill={grid}
                fillOpacity={variant === "grid" ? 0.9 : 0.45}
              />
              <GrowingArc
                cx={cx}
                cy={mid}
                outer={outer}
                inner={inner}
                from={from - turn * fillSweep}
                to={from}
                origin={from}
                fill={single ? colors[1] : datumColor(i)}
                opacity={selected < 0 || selected === i ? 1 : 0.72}
              />
              {variant === "label" && (
                <Text
                  {...font}
                  x={cx + 9}
                  y={mid + (outer + inner) / 2}
                  textAnchor="middle"
                  fill={ink}
                >
                  {row.label}
                </Text>
              )}
            </G>
          )
        })}
        {single &&
          caption(
            data[0].values[series[0].key]?.toLocaleString() ?? "0",
            "Visitors"
          )}
      </G>
    )
  }
  const donut = variant.includes("donut") || variant === "interactive"
  const layers = variant === "stacked" ? series : series.slice(0, 1)
  const sum = data.reduce(
    (v, row) => v + Math.max(0, row.values[series[0].key] ?? 0),
    0
  )
  return (
    <G>
      {layers.map((s, k) => {
        let a = 0
        const layerTotal = data.reduce(
          (v, row) => v + Math.max(0, row.values[s.key] ?? 0),
          0
        )
        return (
          <G key={s.key}>
            {data.map((row, i) => {
              const v = Math.max(0, row.values[s.key] ?? 0)
              const b = a - (turn * v) / (layerTotal || 1)
              const active =
                i === selected &&
                (variant === "donut-active" || variant === "interactive")
              const outer =
                layers.length > 1
                  ? Math.min(r, k ? 90 : 60)
                  : active
                    ? r + 10
                    : r
              const inner =
                layers.length > 1
                  ? k
                    ? Math.min(r * 0.85, 70)
                    : 0
                  : donut
                    ? Math.min(r * 0.85, 60)
                    : 0
              const midAngle = (a + b) / 2,
                previous = a
              a = b
              const labelInside = variant === "label-list"
              const label = pointOnCircle(
                cx,
                cy,
                labelInside ? r * 0.56 : r + 20,
                midAngle
              )
              return (
                <G key={row.label}>
                  <GrowingArc
                    cx={cx}
                    cy={cy}
                    outer={outer}
                    inner={inner}
                    from={b}
                    to={previous}
                    origin={0}
                    delay={400}
                    fill={datumColor(i)}
                    stroke={variant === "separator-none" ? "none" : surface}
                    strokeWidth={
                      ["donut-active", "donut-text", "interactive"].includes(
                        variant
                      )
                        ? 5
                        : 1
                    }
                    activeRing={active && variant === "interactive"}
                    label={
                      variant.startsWith("label") && (
                        <G>
                          {variant === "label" && (
                            <Line
                              x1={pointOnCircle(cx, cy, outer, midAngle).x}
                              y1={pointOnCircle(cx, cy, outer, midAngle).y}
                              x2={label.x}
                              y2={label.y}
                              stroke={muted}
                            />
                          )}
                          <Text
                            {...font}
                            fill={labelInside ? surface : ink}
                            x={label.x}
                            y={label.y + 4}
                            textAnchor={
                              labelInside
                                ? "middle"
                                : Math.abs(label.x - cx) < 6
                                  ? "middle"
                                  : label.x < cx
                                    ? "end"
                                    : "start"
                            }
                          >
                            {labelInside
                              ? row.label.charAt(0).toUpperCase() +
                                row.label.slice(1)
                              : v}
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
      })}
      {variant === "donut-text" && caption(sum.toLocaleString(), "Visitors")}
      {variant === "interactive" &&
        selected >= 0 &&
        caption(
          (data[selected].values[series[0].key] ?? 0).toLocaleString(),
          "Visitors"
        )}
    </G>
  )
}
