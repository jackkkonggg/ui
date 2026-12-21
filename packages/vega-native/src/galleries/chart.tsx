import React, { useState } from "react"
import { Platform, Pressable, View } from "react-native"
import Svg from "react-native-svg"

import { macCursor, macFocusOutline, vegaFocusProps } from "../focus"
import { Text, usePalette } from "../foundations"
import { keyboardProps } from "../keys"
import { useControlRadii } from "../radius"
import { Cartesian } from "./cartesian"
import { ChartHover } from "./chart-hover"
import {
  hitIndex,
  shortLabel,
  total,
  type ChartProps,
  type PlotProps,
} from "./chart-model"
import { MovingTooltip } from "./chart-motion"
import { Polar } from "./polar"

export type {
  ChartProps,
  ChartDatum,
  ChartSeries,
  ChartKind,
} from "./chart-model"

export function Chart({
  kind,
  data,
  series,
  label,
  variant = "default",
  legend = false,
  showGrid,
  showXAxis,
  showTooltip = true,
  barRadius,
  valueMax,
  selectedIndex,
  onSelectedIndexChange,
  height = 220,
  testID,
}: ChartProps) {
  const palette = usePalette()
  const radii = useControlRadii()
  const [width, setWidth] = useState(0)
  const [internal, setInternal] = useState(-1)
  const [focused, setFocused] = useState(false)
  const [inspection, inspect] = useState<
    number | "initial" | "selected" | "idle"
  >("initial")
  const hovered = typeof inspection === "number" ? inspection : undefined
  const selected = Math.max(
    -1,
    Math.min(data.length - 1, hovered ?? selectedIndex ?? internal)
  )
  const choose = (index: number) => {
    inspect("selected")
    if (index === (selectedIndex ?? internal)) return
    setInternal(index)
    onSelectedIndexChange?.(index)
  }
  const move = (direction: number) =>
    choose(Math.max(0, Math.min(data.length - 1, selected + direction)))
  if (!data.length || !series.length) return <Text>No chart data</Text>
  const colors = [
    palette["chart-1"],
    palette["chart-2"],
    palette["chart-3"],
    palette["chart-4"],
    palette["chart-5"],
  ]
  const dateAxis =
    Platform.OS === "macos" &&
    variant === "interactive" &&
    (kind === "bar" || kind === "line" || (kind === "area" && legend)) &&
    /^\d{4}-\d{2}-\d{2}$/.test(data[0].label)
  const plot: PlotProps = {
    dateAxis,
    kind,
    data,
    series,
    variant,
    selected,
    width,
    height,
    colors,
    ink: palette.foreground,
    muted: palette["muted-foreground"],
    surface: palette.card,
    grid: palette.border,
    showGrid,
    showXAxis,
    barRadius: barRadius ?? radii.sm,
    valueMax,
  }
  const polar = kind === "pie" || kind === "radial" || kind === "radar"
  const row = data[selected]
  const summary = row
    ? [
        row.label,
        ...series.map(
          (s) => s.label + " " + (row.values[s.key] ?? 0).toLocaleString()
        ),
      ].join(", ")
    : `${data.length} data points`
  const legendGap = dateAxis ? 16 : 8
  const legendItems =
    kind === "pie"
      ? data.map((d, i) => ({
          label: d.label.charAt(0).toUpperCase() + d.label.slice(1),
          color: colors[i % colors.length],
          icon: undefined,
        }))
      : series.map((s, i) => ({
          label: s.label,
          color: s.color ?? colors[i % colors.length],
          icon: s.icon,
        }))
  return (
    <View
      style={{
        gap: 8,
        paddingBottom: dateAxis && legend ? 4 : 0,
      }}
    >
      <ChartHover
        onHover={(point) => {
          if (!point.inside) inspect("idle")
          else if (width > 0) inspect(hitIndex(plot, point.x, point.y))
        }}
      >
        <Pressable
          {...vegaFocusProps}
          testID={testID}
          accessibilityRole="adjustable"
          accessibilityLabel={label}
          accessibilityHint="Inspect a data point. Use the arrow keys or the increment and decrement actions."
          accessibilityValue={{
            min: 0,
            max: data.length - 1,
            now: Math.max(0, selected),
            text: summary,
          }}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(event) => {
            if (event.nativeEvent.actionName === "increment") move(1)
            if (event.nativeEvent.actionName === "decrement") move(-1)
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false)
            inspect((current) => (current === "selected" ? "idle" : current))
          }}
          {...keyboardProps(
            ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"],
            (key) => {
              if (key === "Home") choose(0)
              else if (key === "End") choose(data.length - 1)
              else move(key === "ArrowRight" || key === "ArrowUp" ? 1 : -1)
            }
          )}
          onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
          onPress={(event) => {
            if (width)
              choose(
                hitIndex(
                  plot,
                  event.nativeEvent.locationX,
                  event.nativeEvent.locationY
                )
              )
          }}
          style={[
            macCursor("pointer"),
            { height, borderRadius: radii.sm },
            macFocusOutline(focused, palette.ring),
          ]}
        >
          {width > 0 && (
            <View
              pointerEvents="none"
              accessible={false}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              <Svg width={width} height={height}>
                {polar ? <Polar {...plot} /> : <Cartesian {...plot} />}
              </Svg>
            </View>
          )}
        </Pressable>
      </ChartHover>
      {legend && (
        <View
          style={{
            flexDirection: "row",
            justifyContent: "center",
            gap: legendGap,
            flexWrap: "wrap",
          }}
        >
          {(dateAxis
            ? legendItems.sort((a, b) => a.label.localeCompare(b.label))
            : legendItems
          ).map((item) => (
            <View
              key={item.label}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                ...(kind === "pie" && width > 0
                  ? {
                      width: Math.max(0, (width - 3 * legendGap) / 4),
                      justifyContent: "center",
                    }
                  : {}),
              }}
            >
              {item.icon ?? (
                <View
                  style={{
                    width: 8,
                    height: 8,
                    backgroundColor: item.color,
                    borderRadius: radii.sm,
                  }}
                />
              )}
              <Text
                type="caption"
                style={{ flexShrink: 1, ...(dateAxis && { lineHeight: 16 }) }}
              >
                {item.label}
              </Text>
            </View>
          ))}
        </View>
      )}
      {showTooltip &&
        row &&
        (hovered !== undefined ||
          inspection === "selected" ||
          (inspection === "initial" && kind === "tooltip")) && (
          <MovingTooltip
            y={Math.max(8, height * 0.34)}
            x={Math.max(
              4,
              Math.min(
                width - Math.min(width - 8, 162),
                ((selected + 0.5) / data.length) * width + 10
              )
            )}
            style={{
              maxWidth: Math.min(168, Math.max(72, width - 8)),
              paddingHorizontal: 10,
              paddingVertical: 6,
              borderRadius: radii.md,
              borderWidth: 1,
              borderColor: palette.border,
              backgroundColor: palette.popover,
              gap: 4,
            }}
          >
            {!["label-none", "advanced", "formatter"].includes(variant) && (
              <Text type="label-strong">
                {variant === "label-custom" && kind === "tooltip"
                  ? "Activities"
                  : variant === "label-formatter"
                    ? new Date(row.label + "T12:00:00").toLocaleDateString(
                        undefined,
                        { month: "long", day: "numeric", year: "numeric" }
                      )
                    : kind === "tooltip" && /^\d{4}-/.test(row.label)
                      ? new Date(row.label + "T12:00:00").toLocaleDateString(
                          "en-US",
                          { weekday: "short" }
                        )
                      : variant === "interactive" && /^\d{4}-/.test(row.label)
                        ? shortLabel(row.label)
                        : row.label}
              </Text>
            )}
            {series.map((s, i) => (
              <View
                key={s.key}
                style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
              >
                {s.icon ??
                  (variant !== "indicator-none" && (
                    <View
                      style={{
                        width: variant === "indicator-line" ? 2 : 8,
                        height: variant === "indicator-line" ? 12 : 8,
                        backgroundColor: s.color ?? colors[i % colors.length],
                        borderRadius: radii.sm,
                      }}
                    />
                  ))}
                <Text type="caption">
                  {s.label}{" "}
                  <Text type="metadata">
                    {(row.values[s.key] ?? 0).toLocaleString()}
                  </Text>
                  {["advanced", "formatter"].includes(variant) ? " kcal" : ""}
                </Text>
              </View>
            ))}
            {variant === "advanced" && (
              <Text type="label-strong">
                Total{" "}
                <Text type="metadata">
                  {total(row, series).toLocaleString()}
                </Text>{" "}
                kcal
              </Text>
            )}
          </MovingTooltip>
        )}
    </View>
  )
}
