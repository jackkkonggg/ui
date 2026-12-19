import { useState } from "react"
import { View } from "react-native"
import Svg, { G, Line, Path, Rect, Text } from "react-native-svg"

type TickFont = { fill: string; fontFamily: string; fontSize: number }
type GridTick = { value: number; y: number; label?: string }
type PlotSeries = {
  key: string
  color: string
  dash?: string
  bars?: readonly { x: number; y: number; width: number; height: number }[]
  paths?: readonly { line: string; area?: string }[]
}

export function ChartGrid({
  ticks,
  left,
  right,
  font,
  color,
  opacity,
  dash,
  zeroColor,
}: {
  ticks: readonly GridTick[]
  left: number
  right: number
  font: TickFont
  color: string
  opacity?: number
  dash?: string
  zeroColor?: string
}) {
  return ticks.map(({ value, y, label }) => {
    const baseline = value === 0 && zeroColor !== undefined
    return (
      <G key={value}>
        <Line
          x1={left}
          x2={right}
          y1={y}
          y2={y}
          stroke={baseline ? zeroColor : color}
          strokeOpacity={opacity}
          strokeDasharray={baseline ? undefined : dash}
        />
        {label !== undefined && (
          <Text
            {...font}
            x={left - 6}
            y={y + Math.round(font.fontSize / 3)}
            textAnchor="end"
          >
            {label}
          </Text>
        )}
      </G>
    )
  })
}

export type ChartPlotProps = {
  height: number
  insets: { top: number; right: number; bottom: number; left: number }
  font: TickFont
  gridColor: string
  zeroColor?: string
  gridDash?: string
  /** A projection relative to the inner plot's top left. Separate paths preserve gaps between samples. */
  project: (
    width: number,
    height: number
  ) => {
    xTicks: readonly {
      x: number
      label: string
      anchor?: "start" | "middle" | "end"
    }[]
    yTicks: readonly GridTick[]
    series: readonly PlotSeries[]
    markers?: readonly { id: string; x: number }[]
  }
}

/** Fixed-height Cartesian plot for live data whose scale and tick labels come from the caller. */
export function ChartPlot({
  height,
  insets,
  font,
  gridColor,
  zeroColor,
  gridDash,
  project,
}: ChartPlotProps) {
  const [width, setWidth] = useState(0)
  const innerWidth = width - insets.left - insets.right
  const innerHeight = height - insets.top - insets.bottom
  const plot =
    innerWidth > 0 && innerHeight > 0 && project(innerWidth, innerHeight)
  return (
    <View
      style={{ width: "100%", height }}
      onLayout={(event) => setWidth(Math.round(event.nativeEvent.layout.width))}
    >
      {plot && (
        <Svg width={width} height={height}>
          <G transform={`translate(${insets.left} ${insets.top})`}>
            <ChartGrid
              ticks={plot.yTicks}
              left={0}
              right={innerWidth}
              font={font}
              color={gridColor}
              zeroColor={zeroColor}
              dash={gridDash}
            />
            {plot.xTicks.map(({ x, label, anchor }, index) => (
              <Text
                key={index}
                {...font}
                x={x}
                y={height - insets.top - 4}
                textAnchor={anchor ?? "middle"}
              >
                {label}
              </Text>
            ))}
            {plot.series.map(({ key, color, bars, paths, dash }) => (
              <G key={key}>
                {bars?.map((bar, index) => (
                  <Rect key={index} {...bar} fill={color} />
                ))}
                {paths?.map(({ line, area }, index) => (
                  <G key={index}>
                    {area && <Path d={area} fill={color} fillOpacity={0.1} />}
                    <Path
                      d={line}
                      stroke={color}
                      strokeWidth={1.5}
                      strokeDasharray={dash}
                      fill="none"
                    />
                  </G>
                ))}
              </G>
            ))}
            {plot.markers?.map(({ id, x }) => (
              <Line
                key={id}
                x1={x}
                x2={x}
                y1={0}
                y2={innerHeight}
                stroke={font.fill}
                strokeDasharray="2 5"
              />
            ))}
          </G>
        </Svg>
      )}
    </View>
  )
}
