import React, { useState } from "react"
import {
  Action,
  Chart,
  Panel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Text,
  type ChartProps,
  usePalette,
} from "@jackkkonggg/vega-native"
import { Platform, View } from "react-native"

import { Glyph } from "./glyph"
import { charts, datasets } from "./registry.generated"
import { visitorRange, visitorRanges } from "./visitor-range"

const colors = ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"] as const
const titleCase = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
type Example = (typeof charts)[number]

export function ChartGalleryPage({
  slug,
  detail = false,
}: {
  slug: string
  detail?: boolean
}) {
  const entry = charts.find((chart) => chart.slug === slug)
  return entry ? (
    <ExampleChart key={slug} entry={entry} detail={detail} />
  ) : (
    <Text>Chart unavailable</Text>
  )
}

function ExampleChart({ entry, detail }: { entry: Example; detail: boolean }) {
  const [width, resize] = useState(0)
  const palette = usePalette()
  const [period, setPeriod] = useState("90")
  const [visible, setVisible] = useState<string>(entry.keys[0])
  const isTooltip = entry.kind === "tooltip"
  const isInteractive = entry.variant === "interactive"
  const mac = Platform.OS === "macos"
  const dateChart =
    mac && isInteractive && ["area", "bar", "line"].includes(entry.kind)
  const firstSelected = isTooltip
    ? 1
    : entry.slug === "chart-bar-active"
      ? 2
      : entry.variant === "donut-active" ||
          (isInteractive && entry.kind === "pie")
        ? 0
        : -1
  const [index, setIndex] = useState(firstSelected)
  const data: ChartProps["data"] = datasets[entry.dataIndex]
  const rows =
    isInteractive && entry.kind === "area" ? visitorRange(data, period) : data
  const toggles = isInteractive && ["bar", "line"].includes(entry.kind)
  const keys: readonly string[] = entry.keys
  const series = keys
    .filter((k) => !toggles || k === visible)
    .map((k) => {
      const colorIndex =
        entry.colorIndices[entry.keys.findIndex((value) => value === k)]
      const iconName =
        entry.kind === "radar"
          ? k === "desktop"
            ? "ArrowLineDown"
            : "ArrowLineUp"
          : entry.kind === "area"
            ? k === "desktop"
              ? "TrendDown"
              : "TrendUp"
            : k === "running"
              ? "Footprints"
              : "Waves"
      return {
        key: k,
        label: titleCase(k),
        color: palette[colors[colorIndex]],
        icon:
          entry.variant === "icons" ? (
            <Glyph name={iconName} size={14} />
          ) : undefined,
      }
    })
  const square = entry.maxPlotWidth
  const edge = Math.min(width || 250, square ?? Infinity)
  const height = square
    ? edge
    : isInteractive
      ? 250
      : Math.max(96, Math.round(((width || 320) * 9) / 16))
  const rowHeader = (toggles || isInteractive) && width >= 450
  const hasControls =
    isInteractive && (toggles || entry.kind === "area" || entry.kind === "pie")
  const description = { color: palette["muted-foreground"] }
  return (
    <Panel
      style={{
        width: "100%",
        padding: 0,
        ...(mac && {
          marginHorizontal: -1,
          marginTop: -1,
          width: undefined,
          alignSelf: "stretch",
        }),
        gap: 24,
        overflow: "hidden",
        paddingBottom: 24,
      }}
    >
      <View
        style={{
          flexDirection: rowHeader ? "row" : "column",
          alignItems: "stretch",
          borderBottomWidth:
            toggles || (isInteractive && entry.kind === "area") ? 1 : 0,
          borderColor: palette.border,
        }}
      >
        <View
          style={{
            gap: 4,
            paddingHorizontal: 24,
            paddingTop: dateChart ? 20 : 24,
            paddingBottom: hasControls ? 20 : entry.headerBottomPadding,
            flexGrow: rowHeader ? 1 : 0,
            flexShrink: 1,
            justifyContent: "center",
            alignItems: "flex-start",
          }}
        >
          <Text
            accessibilityRole="header"
            testID={detail ? "page-title" : undefined}
            type="body-strong"
            style={{
              fontWeight: mac ? "600" : "500",
              fontSize: 16,
              lineHeight: 24,
              letterSpacing: mac ? -0.4 : 0,
            }}
          >
            {entry.title}
          </Text>
          <Text type="body-sm" style={[description, { textAlign: "left" }]}>
            {entry.description}
          </Text>
        </View>
        {isInteractive && (entry.kind === "area" || entry.kind === "pie") && (
          <View
            style={{
              alignSelf: rowHeader ? "center" : "flex-start",
              width: entry.kind === "area" && !mac ? 180 : 145,
              marginHorizontal: 24,
              marginBottom: rowHeader ? 0 : 16,
            }}
          >
            {entry.kind === "area" ? (
              <Select
                value={period}
                onValueChange={(value) => {
                  setPeriod(value)
                  setIndex(-1)
                }}
                testID="chart-range"
              >
                <SelectTrigger
                  aria-label="Date range"
                  style={mac ? { borderRadius: 8, height: 38 } : undefined}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {visitorRanges.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Select
                value={String(Math.max(0, index))}
                onValueChange={(value) => setIndex(Number(value))}
                testID="chart-month"
              >
                <SelectTrigger aria-label="Month">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {data
                    .map((r, i) => ({
                      value: String(i),
                      label: titleCase(r.label),
                    }))
                    .map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            )}
          </View>
        )}
        {toggles && (
          <View style={{ flexDirection: "row" }}>
            {keys.map((key) => (
              <Action
                key={key}
                accessibilityLabel={titleCase(key)}
                accessibilityState={{ selected: visible === key }}
                onPress={() => {
                  setVisible(key)
                  setIndex(-1)
                }}
                style={{
                  flexGrow: 1,
                  flexDirection: "column",
                  alignItems: "flex-start",
                  justifyContent: "center",
                  paddingHorizontal: rowHeader ? 32 : 24,
                  paddingVertical: rowHeader ? 24 : 16,
                  gap: 4,
                  borderWidth: 0,
                  borderLeftWidth: 1,
                  borderTopWidth: rowHeader ? 0 : 1,
                  borderRadius: 0,
                  borderColor: palette.border,
                  backgroundColor:
                    visible === key
                      ? dateChart
                        ? palette.muted + "80"
                        : palette.muted
                      : "transparent",
                }}
              >
                <Text accessible={false} type="caption" style={description}>
                  {titleCase(key)}
                </Text>
                <Text
                  accessible={false}
                  type="body-strong"
                  style={{
                    fontSize: rowHeader ? 30 : 18,
                    lineHeight: rowHeader ? 30 : 18,
                    fontWeight: "700",
                  }}
                >
                  {data
                    .reduce((v, r) => v + (r.values[key] ?? 0), 0)
                    .toLocaleString("en-US")}
                </Text>
              </Action>
            ))}
          </View>
        )}
      </View>
      <View style={{ paddingHorizontal: 24, paddingTop: dateChart ? 24 : 0 }}>
        <View
          onLayout={(event) => resize(event.nativeEvent.layout.width)}
          style={{ alignItems: "center" }}
        >
          <View style={{ width: "100%", maxWidth: square ?? undefined }}>
            <Chart
              testID="chart-plot"
              label={entry.title}
              kind={entry.kind}
              data={rows}
              series={series}
              variant={entry.variant}
              height={Math.max(
                72,
                height - (entry.legend ? (entry.kind === "pie" ? 54 : 28) : 0)
              )}
              legend={entry.legend}
              selectedIndex={index}
              onSelectedIndexChange={setIndex}
            />
          </View>
        </View>
      </View>
      {!!entry.footer.length && (
        <View
          style={{
            paddingHorizontal: 24,
            gap: 6,
            alignItems: entry.centeredFooter ? "center" : "flex-start",
          }}
        >
          <View
            style={{
              flexDirection: "row",
              gap: 7,
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <Text type="body-sm" style={{ fontWeight: "500" }}>
              {entry.footer[0]}
            </Text>
            <Glyph name="TrendUp" size={16} />
          </View>
          <Text
            type="body-sm"
            style={[
              description,
              { textAlign: entry.centeredFooter ? "center" : "left" },
            ]}
          >
            {entry.footer[1]}
          </Text>
        </View>
      )}
    </Panel>
  )
}
