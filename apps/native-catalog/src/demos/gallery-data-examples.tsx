import React, { useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { radii } from "@jackkkonggg/vega-tokens"
import { useWindowDimensions, View, type ViewStyle } from "react-native"
import Svg, { Path } from "react-native-svg"

import { Glyph } from "../galleries/glyph"
import { Hint } from "./layout"

const monthly = [
  { label: "January", values: { desktop: 186, mobile: 80 } },
  { label: "February", values: { desktop: 305, mobile: 200 } },
  { label: "March", values: { desktop: 237, mobile: 120 } },
  { label: "April", values: { desktop: 73, mobile: 190 } },
  { label: "May", values: { desktop: 209, mobile: 130 } },
  { label: "June", values: { desktop: 214, mobile: 140 } },
]
const series = [
  { key: "desktop", label: "Desktop", color: "#2563eb" },
  { key: "mobile", label: "Mobile", color: "#60a5fa" },
]
function IntroChart({ stage = 0 }: { stage?: number }) {
  const [width, measure] = useState(0)
  return (
    <View
      style={{ width: "100%" }}
      onLayout={(e) => measure(e.nativeEvent.layout.width)}
    >
      <V.Chart
        kind="bar"
        variant="grouped"
        valueMax={320}
        data={monthly}
        series={series}
        label="Desktop and mobile visitors, January through June"
        barRadius={4}
        showGrid={stage >= 1}
        showXAxis={stage >= 2}
        showTooltip={stage >= 3}
        legend={stage >= 4}
        height={Math.max(200, (width * 9) / 16) - (stage === 4 ? 26 : 0)}
      />
    </View>
  )
}
type TooltipSample = {
  label?: string
  values: [string, number, number][]
  indicator: "dot" | "line" | "dashed"
  width: number
}
const tooltipSamples: TooltipSample[] = [
  {
    label: "Page Views",
    values: [
      ["Desktop", 186, 1],
      ["Mobile", 80, 2],
    ],
    indicator: "dot",
    width: 128,
  },
  {
    values: [
      ["Chrome", 1286, 3],
      ["Firefox", 1000, 4],
    ],
    indicator: "dashed",
    width: 128,
  },
  {
    label: "Page Views",
    values: [["Desktop", 12486, 3]],
    indicator: "line",
    width: 144,
  },
  { values: [["Chrome", 1286, 1]], indicator: "dot", width: 128 },
]
function TooltipSampleCard({ sample }: { sample: TooltipSample }) {
  const p = V.usePalette(),
    nest = sample.indicator === "line"
  const label = sample.label && (
    <V.Text type="label" style={{ fontSize: 12, lineHeight: 16 }}>
      {sample.label}
    </V.Text>
  )
  return (
    <View
      style={{
        width: sample.width,
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: radii.lg,
        backgroundColor: p.background,
        borderWidth: 1,
        borderColor: p.border,
        gap: 6,
        shadowColor: "#000",
        shadowOpacity: 0.14,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 3 },
      }}
    >
      {!nest && label}
      {sample.values.map(([name, value, index]) => {
        const color = p[("chart-" + index) as "chart-1"]
        return (
          <View
            key={name}
            style={{
              flexDirection: "row",
              alignItems: sample.indicator === "dot" ? "center" : "stretch",
              gap: 8,
            }}
          >
            <View
              style={
                sample.indicator === "dashed"
                  ? {
                      width: 2,
                      borderStyle: "dashed",
                      borderLeftWidth: 2,
                      borderColor: color,
                    }
                  : {
                      width: nest ? 4 : 10,
                      height: nest ? undefined : 10,
                      borderRadius: 2,
                      backgroundColor: color,
                    }
              }
            />
            <View style={{ flex: 1, gap: nest ? 4 : 0 }}>
              {nest && label}
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <V.Text type="caption" style={{ color: p["muted-foreground"] }}>
                  {name}
                </V.Text>
                <V.Text type="metadata" style={{ fontSize: 12 }}>
                  {value.toLocaleString("en-US")}
                </V.Text>
              </View>
            </View>
          </View>
        )
      })}
    </View>
  )
}
type Annotation = {
  label: string
  labelX: number
  labelY: number
  x: number
  y: number
  transform: ViewStyle["transform"]
  w: number
  h: number
  viewBox: string
  path: string
}
const annotations: (Annotation | null)[] = [
  {
    label: "Label",
    labelX: 4,
    labelY: 8,
    x: 22,
    y: 31,
    transform: [{ rotate: "30deg" }],
    w: 50,
    h: 12,
    viewBox: "0 0 193 40",
    path: "M173.928 21.13C115.811 44.938 58.751 45.773 0 26.141c4.227-4.386 7.82-2.715 10.567-1.88 21.133 5.64 42.9 6.266 64.457 7.101 31.066 1.253 60.441-5.848 89.183-17.335 1.268-.418 2.325-1.253 4.861-2.924-14.582-2.924-29.165 2.089-41.845-3.76.212-.835.212-1.879.423-2.714 9.51-.627 19.231-1.253 28.742-2.089 9.51-.835 18.808-1.88 28.318-2.506 6.974-.418 9.933 2.924 7.397 9.19-3.17 8.145-7.608 15.664-11.623 23.391-.423.836-1.057 1.88-1.902 2.298-2.325.835-4.65 1.044-7.186 1.67-.422-2.088-1.479-4.386-1.268-6.265.423-2.506 1.902-4.595 3.804-9.19Z",
  },
  {
    label: "Name",
    labelX: 122,
    labelY: 0,
    x: 85,
    y: 10,
    transform: [{ scaleX: -1 }],
    w: 35,
    h: 42,
    viewBox: "0 0 122 148",
    path: "M0 2.65c6.15-4.024 12.299-2.753 17.812-.847a115.56 115.56 0 0 1 21.84 10.59C70.4 32.727 88.849 61.744 96.483 97.54c1.908 9.108 2.544 18.639 3.817 29.017 8.481-4.871 12.934-14.402 21.416-19.909 1.061 4.236-1.06 6.989-2.756 9.319-6.998 9.531-14.207 19.062-21.63 28.382-3.604 4.448-6.36 4.871-10.177 1.059-8.058-7.837-12.935-17.368-14.42-28.382 0-.424.636-1.059 1.485-2.118 9.118 2.33 6.997 13.979 14.843 18.215 3.393-14.614.848-28.593-2.969-42.149-4.029-14.19-9.33-27.746-17.812-39.82-8.27-11.86-18.66-21.392-30.11-30.287C26.93 11.758 14.207 6.039 0 2.65Z",
  },
  null,
  {
    label: "Indicator",
    labelX: 50,
    labelY: 60,
    x: 30,
    y: 38,
    transform: [{ rotate: "-40deg" }],
    w: 15,
    h: 34,
    viewBox: "0 0 75 175",
    path: "M20.187 175c-4.439-2.109-7.186-2.531-8.032-4.008-3.17-5.484-6.763-10.968-8.454-17.084-5.073-16.242-4.439-32.694-1.057-49.146 5.707-28.053 18.388-52.942 34.24-76.565 1.692-2.531 3.171-5.063 4.862-7.805 0-.21-.211-.632-.634-1.265-4.65 1.265-9.511 2.53-14.161 3.585-2.537.422-5.496.422-8.032-.421-1.48-.422-3.593-2.742-3.593-4.219 0-1.898 1.48-4.218 2.747-5.906 1.057-1.054 2.96-1.265 4.65-1.687C35.406 7.315 48.088 3.729 60.98.776c10.99-2.53 14.584 1.055 13.95 11.812-.634 11.18-.846 22.358-1.268 33.326-.212 3.375-.846 6.96-1.268 10.757-8.878-4.007-8.878-4.007-12.048-38.177C47.03 33.259 38.153 49.289 29.91 65.741 21.667 82.193 16.17 99.49 13.212 117.84c-2.959 18.984.634 36.912 6.975 57.161Z",
  },
]
function TooltipAnatomy() {
  const { width } = useWindowDimensions(),
    p = V.usePalette(),
    [available, measure] = useState(448)
  return (
    <View
      style={{
        alignSelf: "center",
        width: "100%",
        maxWidth: 448,
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "center",
      }}
      onLayout={(e) => measure(e.nativeEvent.layout.width)}
    >
      {tooltipSamples.map((sample, i) => {
        if (i === 2 && width < 768) return null
        const annotation = annotations[i]
        return (
          <View
            key={i}
            style={{
              width:
                width >= 768
                  ? Math.min(224, available / 2)
                  : Math.min(224, available),
              height: 137,
              padding: 16,
              justifyContent: i === 3 ? "flex-start" : "center",
              alignItems: i === 3 ? "flex-start" : "center",
            }}
          >
            <TooltipSampleCard sample={sample} />
            {annotation && (
              <>
                <View
                  style={{
                    position: "absolute",
                    left: annotation.labelX,
                    top: annotation.labelY,
                  }}
                >
                  <V.Text type="label">{annotation.label}</V.Text>
                </View>
                <View
                  pointerEvents="none"
                  style={{
                    position: "absolute",
                    left: annotation.x,
                    top: annotation.y,
                    transform: annotation.transform,
                  }}
                >
                  <Svg
                    width={annotation.w}
                    height={annotation.h}
                    viewBox={annotation.viewBox}
                  >
                    <Path d={annotation.path} fill={p.foreground} />
                  </Svg>
                </View>
              </>
            )}
          </View>
        )
      })}
    </View>
  )
}
const invoices = [
  {
    id: "INV001",
    cells: {
      invoice: "INV001",
      status: "Paid",
      method: "Credit Card",
      amount: "$250.00",
    },
  },
  {
    id: "INV002",
    cells: {
      invoice: "INV002",
      status: "Pending",
      method: "PayPal",
      amount: "$150.00",
    },
  },
  {
    id: "INV003",
    cells: {
      invoice: "INV003",
      status: "Unpaid",
      method: "Bank Transfer",
      amount: "$350.00",
    },
  },
]
function InvoiceTable() {
  const p = V.usePalette()
  return (
    <View style={{ width: "100%", gap: 16 }}>
      <V.Table
        columns={[
          { key: "invoice", label: "Invoice", width: 100, fixed: true },
          { key: "status", label: "Status", width: 80 },
          { key: "method", label: "Method", width: 120 },
          { key: "amount", label: "Amount", width: 80, align: "right" },
        ]}
        rows={invoices}
        footer={
          <View
            style={{
              minHeight: 40,
              paddingHorizontal: 8,
              backgroundColor: p.muted + "80",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <V.Text type="label">Total</V.Text>
            <V.Text type="label">$2,500.00</V.Text>
          </View>
        }
      />
      <View style={{ alignItems: "center" }}>
        <Hint>A list of your recent invoices.</Hint>
      </View>
    </View>
  )
}
const products = [
  { id: "mouse", cells: { name: "Wireless Mouse", price: "$29.99" } },
  { id: "keyboard", cells: { name: "Mechanical Keyboard", price: "$129.99" } },
  { id: "hub", cells: { name: "USB-C Hub", price: "$49.99" } },
]
function ProductTable() {
  return (
    <View style={{ width: "100%" }}>
      <V.Table
        rows={products}
        columns={[
          { key: "name", label: "Product", width: 170 },
          { key: "price", label: "Price", width: 100 },
          {
            key: "actions",
            label: "Actions",
            align: "right",
            width: 62,
            render: (row) => (
              <V.DropdownMenu>
                <V.DropdownMenuTrigger
                  aria-label={"Open menu for " + row.cells.name}
                  style={{
                    minHeight: 32,
                    width: 32,
                    alignSelf: "flex-end",
                    paddingHorizontal: 0,
                    paddingVertical: 0,
                    justifyContent: "center",
                  }}
                >
                  <Glyph name="DotsThree" />
                </V.DropdownMenuTrigger>
                <V.DropdownMenuContent align="end" width={154}>
                  <V.DropdownMenuItem key="edit">Edit</V.DropdownMenuItem>
                  <V.DropdownMenuItem key="duplicate">
                    Duplicate
                  </V.DropdownMenuItem>
                  <V.DropdownMenuSeparator />
                  <V.DropdownMenuItem key="delete" variant="destructive">
                    Delete
                  </V.DropdownMenuItem>
                </V.DropdownMenuContent>
              </V.DropdownMenu>
            ),
          },
        ]}
      />
    </View>
  )
}
export const galleryDataExamples = {
  "chart-example": () => <IntroChart />,
  "chart-example-grid": () => <IntroChart stage={1} />,
  "chart-example-axis": () => <IntroChart stage={2} />,
  "chart-example-tooltip": () => <IntroChart stage={3} />,
  "chart-example-legend": () => <IntroChart stage={4} />,
  "chart-tooltip": TooltipAnatomy,
  "table-footer": InvoiceTable,
  "table-actions": ProductTable,
}
