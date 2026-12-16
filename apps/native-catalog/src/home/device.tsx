import React, { useState } from "react"
import {
  Action,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  Text,
  usePalette,
} from "@jackkkonggg/vega-native"
import { View } from "react-native"
import Svg, { Path } from "react-native-svg"

import { DemoMenuItems } from "../demos/menu-items"
import { Glyph } from "../galleries/glyph"
import { Card, CardHeading, layout, Notice } from "./card"
import data from "./fixtures.json"

const qrPath = data.qrRows
  .flatMap((row, y) => {
    const runs = [...row.matchAll(/1+/g)]
    return runs.map(
      (run) =>
        "M" +
        run.index +
        " " +
        y +
        "h" +
        run[0].length +
        "v1h-" +
        run[0].length +
        "Z"
    )
  })
  .join("")

export function QrConnect() {
  const p = usePalette()
  return (
    <Card>
      <View style={{ alignItems: "center", paddingTop: 24 }}>
        <View
          style={{
            padding: 16,
            borderWidth: 1,
            borderColor: p.border,
            borderRadius: 8,
            backgroundColor: "white",
          }}
        >
          <Svg
            width={160}
            height={160}
            viewBox="0 0 21 21"
            accessibilityRole="image"
            accessibilityLabel="Connect device QR code"
          >
            <Path d={qrPath} fill="black" />
          </Svg>
        </View>
      </View>
      <CardHeading
        centered
        title="Scan to connect your mobile device"
        description="Open the Ledger mobile app and scan this code to link your device."
      />
    </Card>
  )
}

const payments = [
  [
    "Gear",
    "Change transfer limit",
    "Adjust how much you can send from your balance.",
  ],
  [
    "Calendar",
    "Scheduled transfers",
    "Set up a transfer to send at a later date.",
  ],
  [
    "ArrowClockwise",
    "Recurring card payments",
    "Manage your repeated card transactions.",
  ],
]
export function Payments() {
  const p = usePalette()
  const [notice, setNotice] = useState("")
  return (
    <Card>
      <View style={layout.row}>
        <Action
          onPress={() => setNotice("")}
          style={{ minHeight: 0, paddingHorizontal: 0, paddingVertical: 0 }}
        >
          Home
        </Action>
        <Glyph name="CaretRight" size={12} />
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label="Account options"
            style={{
              width: 32,
              minHeight: 32,
              paddingHorizontal: 0,
              justifyContent: "center",
            }}
          >
            <Glyph name="DotsThreeOutline" size={16} />
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DemoMenuItems
              items={["Profile", "Statements", "Documents"].map((label) => ({
                label,
                value: label,
                onSelect: () => setNotice(label),
              }))}
            />
          </DropdownMenuContent>
        </DropdownMenu>
        <Glyph name="CaretRight" size={12} />
        <Text type="label">Payments</Text>
      </View>
      <View style={{ gap: 16 }}>
        {payments.map(([icon, title, description]) => (
          <Action
            key={title}
            accessibilityLabel={title}
            onPress={() => setNotice(title)}
            style={{
              ...layout.item,
              paddingHorizontal: 16,
              paddingVertical: 14,
              backgroundColor: p.muted + "80",
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
            }}
          >
            <Glyph name={icon} size={18} />
            <View style={[layout.flexible, { gap: 4 }]}>
              <Text type="label" style={{ lineHeight: 19 }}>
                {title}
              </Text>
              <Text
                type="body-sm"
                style={{ lineHeight: 21, color: p["muted-foreground"] }}
              >
                {description}
              </Text>
            </View>
            <Glyph name="CaretRight" size={16} />
          </Action>
        ))}
      </View>
      <Notice>{notice}</Notice>
    </Card>
  )
}
