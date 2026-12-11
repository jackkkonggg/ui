import React, { useState } from "react"
import { Action, Text, usePalette } from "@jackkkonggg/vega-native"
import { View } from "react-native"

import { Glyph } from "../galleries/glyph"
import { Card, layout } from "./card"

const groups = {
  Overview: [
    ["ChartLine", "Analytics"],
    ["ArrowsLeftRight", "Transactions"],
    ["TrendUp", "Investments"],
    ["Bank", "Accounts"],
    ["ChartPie", "Spending"],
  ],
  Planning: [
    ["FileText", "Documents"],
    ["Wallet", "Budget"],
    ["ChartBar", "Reports"],
    ["Target", "Goals"],
    ["Calendar", "Calendar"],
  ],
  Support: [
    ["Question", "Help Center"],
    ["BookOpen", "Docs"],
    ["Chat", "Contact Us"],
    ["Pulse", "Status"],
    ["Globe", "Community"],
  ],
  Account: [
    ["User", "Profile"],
    ["CreditCard", "Billing"],
    ["Bell", "Notifications"],
    ["Shield", "Security"],
    ["Palette", "Appearance"],
  ],
} as const
type Group = keyof typeof groups
function SidebarSection({ group }: { group: Group }) {
  const p = usePalette()
  const [selected, setSelected] = useState<string>(
    group === "Overview" ? "Analytics" : group === "Account" ? "Billing" : ""
  )
  return (
    <View style={layout.flexible}>
      <Card style={{ padding: 7, gap: 0 }}>
        <View
          style={{
            minHeight: 32,
            justifyContent: "center",
            paddingHorizontal: 8,
          }}
        >
          <Text type="caption" style={{ color: p["muted-foreground"] }}>
            {group}
          </Text>
        </View>
        <View style={{ gap: 4 }}>
          {groups[group].map(([icon, label]) => (
            <Action
              key={label}
              active={selected === label}
              accessibilityLabel={label}
              accessibilityState={{ selected: selected === label }}
              onPress={() => setSelected(label)}
              style={{
                minHeight: 32,
                paddingHorizontal: 8,
                paddingVertical: 0,
                gap: 8,
              }}
            >
              <Glyph name={icon} size={16} />
              <View style={layout.flexible}>
                <Text accessible={false} numberOfLines={1} type="body-sm">
                  {label}
                </Text>
              </View>
            </Action>
          ))}
        </View>
      </Card>
    </View>
  )
}
export function SidebarCards({ large }: { large: boolean }) {
  const rows: Group[][] = large
    ? [
        ["Planning", "Support"],
        ["Overview", "Account"],
      ]
    : [
        ["Overview", "Planning"],
        ["Support", "Account"],
      ]
  const gap = large ? 24 : 16
  return (
    <View style={{ gap }}>
      {rows.map((row) => (
        <View key={row[0]} style={{ flexDirection: "row", gap }}>
          {row.map((group) => (
            <SidebarSection key={group} group={group} />
          ))}
        </View>
      ))}
    </View>
  )
}
