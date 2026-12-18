import React, { useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { Platform, View } from "react-native"

import { Hint } from "./layout"

const april = [
  { label: "Apr 1", values: { desktop: 222, mobile: 150 } },
  { label: "Apr 2", values: { desktop: 97, mobile: 180 } },
  { label: "Apr 3", values: { desktop: 167, mobile: 120 } },
  { label: "Apr 4", values: { desktop: 242, mobile: 260 } },
  { label: "Apr 5", values: { desktop: 373, mobile: 290 } },
  { label: "Apr 6", values: { desktop: 301, mobile: 340 } },
  { label: "Apr 7", values: { desktop: 245, mobile: 180 } },
  { label: "Apr 8", values: { desktop: 409, mobile: 320 } },
  { label: "Apr 9", values: { desktop: 59, mobile: 110 } },
  { label: "Apr 10", values: { desktop: 261, mobile: 190 } },
  { label: "Apr 11", values: { desktop: 327, mobile: 350 } },
  { label: "Apr 12", values: { desktop: 292, mobile: 210 } },
  { label: "Apr 13", values: { desktop: 342, mobile: 380 } },
  { label: "Apr 14", values: { desktop: 137, mobile: 220 } },
  { label: "Apr 15", values: { desktop: 120, mobile: 170 } },
  { label: "Apr 16", values: { desktop: 138, mobile: 190 } },
  { label: "Apr 17", values: { desktop: 446, mobile: 360 } },
  { label: "Apr 18", values: { desktop: 364, mobile: 410 } },
  { label: "Apr 19", values: { desktop: 243, mobile: 180 } },
  { label: "Apr 20", values: { desktop: 89, mobile: 150 } },
  { label: "Apr 21", values: { desktop: 137, mobile: 200 } },
  { label: "Apr 22", values: { desktop: 224, mobile: 170 } },
  { label: "Apr 23", values: { desktop: 138, mobile: 230 } },
  { label: "Apr 24", values: { desktop: 387, mobile: 290 } },
  { label: "Apr 25", values: { desktop: 215, mobile: 250 } },
  { label: "Apr 26", values: { desktop: 75, mobile: 130 } },
  { label: "Apr 27", values: { desktop: 383, mobile: 420 } },
  { label: "Apr 28", values: { desktop: 122, mobile: 180 } },
  { label: "Apr 29", values: { desktop: 315, mobile: 240 } },
  { label: "Apr 30", values: { desktop: 454, mobile: 380 } },
]
export function ChartPreview() {
  const [active, set] = useState<"desktop" | "mobile">("desktop"),
    [width, measure] = useState(638),
    p = V.usePalette()
  const wide = width >= 480
  return (
    <V.Card
      onLayout={(e) => measure(e.nativeEvent.layout.width)}
      style={{
        gap: 24,
        padding: 0,
        paddingBottom: 16,
        borderWidth: 0,
        overflow: "hidden",
      }}
    >
      <View
        style={{
          flexDirection: wide ? "row" : "column",
          gap: 4,
          borderBottomWidth: 1,
          borderColor: p.border,
        }}
      >
        <View
          style={{
            flex: wide ? 1 : undefined,
            paddingHorizontal: 24,
            paddingTop: wide ? 0 : 16,
            paddingBottom: wide ? 0 : 12,
            justifyContent: "center",
            gap: 4,
          }}
        >
          <V.Text
            type="label"
            style={{ fontSize: 16, lineHeight: 24, fontWeight: "600" }}
          >
            Bar Chart - Interactive
          </V.Text>
          <Hint>Showing total visitors for the last 3 months</Hint>
        </View>
        <View style={{ flexDirection: "row" }}>
          {(["desktop", "mobile"] as const).map((key) => (
            <V.Action
              key={key}
              restingBackgroundColor={
                key === active ? p.muted + "80" : "transparent"
              }
              accessibilityLabel={key}
              accessibilityState={{ selected: key === active }}
              onPress={() => set(key)}
              style={{
                flex: wide ? undefined : 1,
                flexDirection: "column",
                alignItems: "flex-start",
                justifyContent: "center",
                gap: 4,
                borderRadius: 0,
                borderWidth: 0,
                borderTopWidth: wide ? 0 : 1,
                borderLeftWidth: wide || key === "mobile" ? 1 : 0,
                borderColor: p.border,
                paddingHorizontal: wide ? 32 : 24,
                paddingVertical: wide ? 24 : 16,
              }}
            >
              <V.Text
                type="caption"
                style={{
                  color: p["muted-foreground"],
                  fontSize: 12,
                  lineHeight: 16,
                }}
              >
                {key === "desktop" ? "Desktop" : "Mobile"}
              </V.Text>
              <V.Text
                type="heading"
                style={{
                  fontSize: wide ? 30 : 18,
                  lineHeight: wide ? 30 : 18,
                  letterSpacing: 0,
                  top: wide && Platform.OS === "macos" ? 4 : 0,
                  fontWeight: "700",
                  color: p.foreground + "cc",
                }}
              >
                {april
                  .reduce((total, d) => total + d.values[key], 0)
                  .toLocaleString()}
              </V.Text>
            </V.Action>
          ))}
        </View>
      </View>
      <View
        style={{
          paddingHorizontal: wide ? 24 : 8,
          paddingVertical: wide ? 24 : 0,
        }}
      >
        <V.Chart
          kind="bar"
          variant="interactive"
          label="Daily visitors in April"
          data={april}
          series={[
            {
              key: active,
              label: active === "desktop" ? "Desktop" : "Mobile",
              color: p[active === "desktop" ? "chart-2" : "chart-1"],
            },
          ]}
          valueMax={600}
          height={250}
        />
      </View>
    </V.Card>
  )
}
