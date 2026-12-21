import type { ReactNode } from "react"
import { Text, usePalette } from "@jackkkonggg/vega-native"
import { colors, sharpRadii as radii } from "@jackkkonggg/vega-tokens"
import { View } from "react-native"

import snippets from "./chart-tutorial-snippets.json"
import { CodePane } from "./code-examples"

const additions = {
  "chart-example-grid": {
    intro: "Let's add a grid to the chart.",
    first: "Choose the bounds of the value axis.",
    instruction:
      "Set the upper bound to 320. The horizontal grid lines divide that range into four equal intervals.",
    prop: "showGrid",
    second: "Show the horizontal grid lines.",
  },
  "chart-example-axis": {
    intro: "Add an x-axis to show the month below each pair of bars.",
    first: "Label each data point.",
    instruction:
      "The chart uses the label on each data point for its x-axis. January through June appear as Jan through Jun.",
    prop: "showXAxis",
    second: "Show the month labels on the x-axis.",
  },
  "chart-example-tooltip": {
    intro:
      "Use a tooltip to inspect the desktop and mobile totals for an individual month.",
    first: "Give each series a readable label.",
    instruction:
      "The tooltip shows the month's name and the label, color, and value of each series.",
    prop: "showTooltip",
    second: "Enable the tooltip on your chart.",
  },
  "chart-example-legend": {
    intro: "Place a legend below the chart to identify the two series.",
    first: "Choose the legend labels and colors.",
    instruction:
      "Each series supplies its legend label and swatch. The legend follows the order of the series array.",
    prop: "legend",
    second: "Show the legend below the bars.",
  },
} as const
type Addition = keyof typeof additions
type TutorialName = "chart-example" | Addition

export function isChartTutorial(name: string): name is TutorialName {
  return name === "chart-example" || Object.hasOwn(additions, name)
}

function Paragraph({ children }: { children: ReactNode }) {
  return <Text style={{ fontSize: 15, lineHeight: 25 }}>{children}</Text>
}

function Note({
  important,
  children,
}: {
  important?: boolean
  children: string
}) {
  const p = usePalette()
  const dark = p === colors.dark
  return (
    <View
      style={{
        padding: 16,
        borderWidth: 1,
        borderRadius: radii.lg,
        borderColor: important ? (dark ? "#451a03" : "#fde68a") : p.border,
        backgroundColor: important ? (dark ? "#451a0380" : "#fffbeb") : p.card,
      }}
    >
      <Paragraph>
        <Text type="label" style={{ fontSize: 15, lineHeight: 25 }}>
          {important ? "Important: " : "Note: "}
        </Text>
        {children}
      </Paragraph>
    </View>
  )
}

function Step({
  wide,
  number,
  title,
  children,
}: {
  wide: boolean
  number: number
  title: string
  children: ReactNode
}) {
  const p = usePalette()
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <View
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[
            {
              width: wide ? 36 : 24,
              height: wide ? 36 : 24,
              borderRadius: 18,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: p.muted,
            },
            wide && {
              position: "absolute",
              left: -50,
              top: -4,
              borderWidth: 4,
              borderColor: p.background,
            },
          ]}
        >
          <Text
            accessible={false}
            type="metadata"
            style={{ fontSize: 14, lineHeight: 20 }}
          >
            {number}
          </Text>
        </View>
        <Text
          accessibilityRole="header"
          accessibilityLabel={`Step ${number}. ${title}`}
          type="heading"
          style={{ flex: 1, fontSize: 18, lineHeight: 28, fontWeight: "600" }}
        >
          {title}
        </Text>
      </View>
      {children}
    </View>
  )
}

function Snippet({ id }: { id: keyof typeof snippets }) {
  return <CodePane kind="typeset" sample={snippets[id]} />
}

export function ChartTutorial({
  name,
  wide,
  preview,
}: {
  name: TutorialName
  wide: boolean
  preview: ReactNode
}) {
  const p = usePalette()
  const addition = name === "chart-example" ? null : additions[name]
  return (
    <View style={{ gap: 16 }}>
      <Paragraph>
        {addition?.intro ??
          "Let's build your first chart. We'll build a bar chart, add a grid, axis, tooltip and legend."}
      </Paragraph>
      <View
        style={[
          { gap: 32 },
          wide && {
            marginLeft: 16,
            paddingLeft: 32,
            borderLeftWidth: 1,
            borderColor: p.border,
          },
        ]}
      >
        {name === "chart-example" ? (
          <>
            <Step wide={wide} number={1} title="Start by defining your data">
              <Paragraph>
                The following data represents the number of desktop and mobile
                users for each month.
              </Paragraph>
              <Note>
                Each point has a label and a values object. Match the keys in
                values to the keys in your series.
              </Note>
              <Snippet id="data" />
            </Step>
            <Step wide={wide} number={2} title="Define your chart config">
              <Paragraph>
                Define a series for each group of bars. Its label and color are
                shared by the plot, tooltip, and legend.
              </Paragraph>
              <Snippet id="series" />
            </Step>
            <Step wide={wide} number={3} title="Build your chart">
              <Paragraph>
                Import Chart from the native package and pass it the data and
                series.
              </Paragraph>
              <Snippet id="import" />
              <Note important>
                Give the plot a measurable width. This example measures its
                container and keeps the chart at least 200 points high as the
                window changes size.
              </Note>
              {preview}
            </Step>
          </>
        ) : (
          <>
            <Step wide={wide} number={1} title={additions[name].first}>
              <Paragraph>{additions[name].instruction}</Paragraph>
            </Step>
            <Step wide={wide} number={2} title={additions[name].second}>
              <Snippet id={additions[name].prop} />
              {preview}
              {name === "chart-example-tooltip" && (
                <Paragraph>
                  Hover over a bar on Mac, tap on iPhone, or use the arrow keys
                  to inspect a month.
                </Paragraph>
              )}
            </Step>
          </>
        )}
      </View>
      {name === "chart-example-legend" && (
        <Paragraph>You've built your first chart.</Paragraph>
      )}
    </View>
  )
}
