import React, { useState } from "react"
import {
  Action,
  Button,
  Chart,
  Icon,
  Panel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Text,
  ToggleGroup,
  ToggleGroupItem,
  usePalette,
} from "@jackkkonggg/vega-native"
import { View } from "react-native"

import { DashboardTable, useDocuments } from "./dashboard-table"
import { Glyph } from "./glyph"
import { charts, datasets } from "./registry.generated"
import { visitorRange, visitorRanges } from "./visitor-range"

const metrics = [
  [
    "Total Revenue",
    "$1,250.00",
    "+12.5%",
    "Trending up this month",
    "Visitors for the last 6 months",
  ],
  [
    "New Customers",
    "1,234",
    "-20%",
    "Down 20% this period",
    "Acquisition needs attention",
  ],
  [
    "Active Accounts",
    "45,678",
    "+12.5%",
    "Strong user retention",
    "Engagement exceed targets",
  ],
  [
    "Growth Rate",
    "4.5%",
    "+4.5%",
    "Steady performance increase",
    "Meets growth projections",
  ],
]
export function Dashboard({ example = false }: { example?: boolean }) {
  const p = usePalette()
  const table = useDocuments()
  const [compactNav, showNav] = useState(false),
    [width, resize] = useState(0),
    [selectedRange, setRange] = useState<string>(),
    [section, setSection] = useState("Dashboard")
  const wide = width >= 768
  const navWidth = wide ? 256 : width - 2
  const mainWidth = Math.max(0, width - 2 - (wide ? navWidth : 0))
  const padding = width >= 980 ? 24 : 16
  const gridWidth = Math.max(0, mainWidth - padding * 2)
  const columns = mainWidth >= 1024 ? 4 : mainWidth >= 576 ? 2 : 1
  const cardWidth = Math.max(
    0,
    Math.floor((gridWidth - (columns - 1) * 16) / columns)
  )
  const range = selectedRange ?? (wide ? "90" : "7")
  const trendData =
    datasets[
      charts.find((chart) => chart.slug === "chart-area-interactive")!.dataIndex
    ]
  const routes = [
    ["Dashboard", "House"],
    ["Lifecycle", "List"],
    ["Analytics", "ChartBar"],
    ["Projects", "Folder"],
    ["Team", "UsersThree"],
  ]
  const documentsRoutes = [
    ["Data Library", "Database"],
    ["Reports", "FileText"],
    ["Word Assistant", "Robot"],
    ["More", "DotsThree"],
  ]
  const link = ([label, icon]: string[]) => (
    <Action
      key={label}
      active={section === label && label !== "Dashboard"}
      onPress={() => {
        setSection(label)
        showNav(false)
      }}
      style={{ paddingHorizontal: 8, minHeight: 32 }}
    >
      <Glyph name={icon} size={16} />
      <Text type="body-sm">{label}</Text>
    </Action>
  )
  const tableOnly = !["Dashboard", "Analytics"].includes(section)
  const navigation = (
    <View
      style={{
        width: Math.max(0, navWidth),
        flexShrink: 0,
        paddingHorizontal: 8,
        gap: 3,
        backgroundColor: p.sidebar,
        borderRightWidth: wide ? 1 : 0,
        borderColor: p.border,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          height: 49,
          paddingHorizontal: 8,
          borderBottomWidth: 1,
          borderColor: p.border,
        }}
      >
        <Glyph name="Command" size={20} />
        <Text type="body-strong">Acme Inc.</Text>
      </View>
      <Text type="caption" style={{ color: p["muted-foreground"], padding: 8 }}>
        Home
      </Text>
      {routes.map(link)}
      <Text
        type="caption"
        style={{ color: p["muted-foreground"], padding: 8, marginTop: 10 }}
      >
        Documents
      </Text>
      {documentsRoutes.map(link)}
    </View>
  )
  return (
    <View
      onLayout={(e) => resize(e.nativeEvent.layout.width)}
      style={{
        width: "100%",
        minWidth: 0,
        minHeight: 320,
        borderWidth: 1,
        borderColor: p.border,
        borderRadius: 8,
        overflow: "hidden",
        flexDirection: wide ? "row" : "column",
      }}
    >
      {(wide || compactNav) && navigation}
      {width > 0 && (
        <View
          style={{ width: mainWidth, flexGrow: 0, flexShrink: 0, minWidth: 0 }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              height: 49,
              paddingHorizontal: padding,
              borderBottomWidth: 1,
              borderColor: p.border,
            }}
          >
            {!wide && (
              <Action
                accessibilityLabel="Toggle navigation"
                onPress={() => showNav(!compactNav)}
              >
                <Glyph name="Sidebar" size={16} />
              </Action>
            )}
            <Text
              accessibilityRole="header"
              testID={example ? "page-title" : undefined}
              type="body-strong"
              style={{ fontSize: 16, fontWeight: "500" }}
            >
              Documents
            </Text>
            <View style={{ flex: 1 }} />
            <Button
              size="sm"
              onClick={() => {
                setSection("Data Library")
                table.add()
              }}
            >
              <Icon name="plus-circle" />
              Quick Create
            </Button>
          </View>
          <View style={{ width: mainWidth, gap: 24, padding }}>
            {!tableOnly && (
              <>
                <View style={{ width: gridWidth, gap: 16 }}>
                  {Array.from(
                    { length: Math.ceil(metrics.length / columns) },
                    (_, i) => (
                      <View
                        key={i}
                        style={{
                          width: gridWidth,
                          flexDirection: "row",
                          gap: 16,
                        }}
                      >
                        {metrics
                          .slice(i * columns, (i + 1) * columns)
                          .map(([label, value, change, trend, context]) => (
                            <Panel
                              key={label}
                              style={{
                                width: cardWidth,
                                minWidth: 0,
                                minHeight: 178,
                                padding: 24,
                                gap: 6,
                              }}
                            >
                              <View
                                style={{
                                  flexDirection: "row",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  gap: 4,
                                  flexWrap: "wrap",
                                }}
                              >
                                <Text
                                  type="body-sm"
                                  style={{ color: p["muted-foreground"] }}
                                >
                                  {label}
                                </Text>
                                <View
                                  style={{
                                    flexDirection: "row",
                                    gap: 3,
                                    paddingHorizontal: 6,
                                    paddingVertical: 2,
                                    borderRadius: 4,
                                    borderWidth: 1,
                                    borderColor: p.border,
                                    alignItems: "center",
                                  }}
                                >
                                  <Glyph
                                    name={
                                      change.startsWith("-")
                                        ? "TrendDown"
                                        : "TrendUp"
                                    }
                                    size={12}
                                  />
                                  <Text type="caption">{change}</Text>
                                </View>
                              </View>
                              <Text
                                type="heading"
                                style={{
                                  fontSize: cardWidth >= 250 ? 30 : 24,
                                  lineHeight: cardWidth >= 250 ? 36 : 32,
                                  fontWeight: "600",
                                  letterSpacing: -0.5,
                                  fontVariant: ["tabular-nums"],
                                }}
                              >
                                {value}
                              </Text>
                              <View
                                style={{
                                  flexDirection: "row",
                                  alignItems: "center",
                                  flexWrap: "wrap",
                                  gap: 5,
                                  marginTop: 16,
                                }}
                              >
                                <Text
                                  type="body-sm"
                                  style={{ fontWeight: "500" }}
                                >
                                  {trend}
                                </Text>
                                <Glyph
                                  name={
                                    change.startsWith("-")
                                      ? "TrendDown"
                                      : "TrendUp"
                                  }
                                  size={15}
                                />
                              </View>
                              <Text
                                type="body-sm"
                                style={{ color: p["muted-foreground"] }}
                              >
                                {context}
                              </Text>
                            </Panel>
                          ))}
                      </View>
                    )
                  )}
                </View>
                <Panel style={{ width: gridWidth, padding: 24 }}>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: 8,
                    }}
                  >
                    <View>
                      <Text type="body-strong">Total Visitors</Text>
                      <Text
                        type="body-sm"
                        style={{ color: p["muted-foreground"] }}
                      >
                        {gridWidth >= 540
                          ? "Total for the last 3 months"
                          : "Last 3 months"}
                      </Text>
                    </View>
                    {gridWidth >= 767 ? (
                      <ToggleGroup
                        aria-label="Date range"
                        spacing={0}
                        value={[range]}
                        onValueChange={(values) => setRange(values[0] ?? "90")}
                      >
                        {visitorRanges.map((option) => (
                          <ToggleGroupItem
                            key={option.value}
                            value={option.value}
                          >
                            {option.label}
                          </ToggleGroupItem>
                        ))}
                      </ToggleGroup>
                    ) : (
                      <View style={{ width: 156 }}>
                        <Select value={range} onValueChange={setRange}>
                          <SelectTrigger aria-label="Date range" size="sm">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {visitorRanges.map((option) => (
                              <SelectItem
                                key={option.value}
                                value={option.value}
                              >
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </View>
                    )}
                  </View>
                  <Chart
                    label="Total visitors"
                    kind="area"
                    data={visitorRange(trendData, range)}
                    series={[
                      { key: "mobile", label: "Mobile", color: p.primary },
                      { key: "desktop", label: "Desktop", color: p.primary },
                    ]}
                    variant="interactive"
                    height={250}
                  />
                </Panel>
              </>
            )}
            {section !== "Analytics" && (
              <DashboardTable
                table={table}
                width={gridWidth}
                desktop={width >= 1024}
                searchable={tableOnly}
                wide={wide}
              />
            )}
          </View>
        </View>
      )}
    </View>
  )
}
