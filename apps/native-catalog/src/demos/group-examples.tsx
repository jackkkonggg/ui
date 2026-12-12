import React, { useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { View } from "react-native"

import { DemoFrame, DemoIcon, Hint } from "./layout"

const positions = ["Top", "Bottom", "Left", "Right"]
function Positions({
  labels = positions,
  size = "default",
  spacing = 2,
}: {
  labels?: string[]
  size?: "sm" | "default"
  spacing?: number
}) {
  const [value, set] = useState([labels[0].toLowerCase()])
  return (
    <V.ToggleGroup
      label="Position"
      variant="outline"
      hideLabel
      multiple={false}
      value={value}
      onValueChange={set}
      spacing={spacing}
      size={size}
      options={labels.map((label) => ({
        value: label.toLowerCase(),
        label,
        accessibilityLabel: "Toggle " + label.toLowerCase(),
      }))}
    />
  )
}
export function FormatGroup({
  disabled = false,
  vertical = false,
  variant = "default",
}: {
  disabled?: boolean
  vertical?: boolean
  variant?: "default" | "outline"
}) {
  const [value, set] = useState(vertical ? ["bold", "italic"] : [])
  const names = ["TextB", "TextItalic", "TextUnderline"] as const
  return (
    <V.ToggleGroup
      label="Formatting"
      multiple
      hideLabel
      value={value}
      onValueChange={set}
      disabled={disabled}
      variant={variant}
      orientation={vertical ? "vertical" : "horizontal"}
      spacing={vertical ? 1 : undefined}
      options={["bold", "italic", "underline"].map((v, i) => ({
        value: v,
        label: v,
        accessibilityLabel: "Toggle " + v,
        content: <DemoIcon name={names[i]} />,
      }))}
    />
  )
}
function FontWeights() {
  const [value, set] = useState(["normal"])
  const weights = ["300", "400", "500", "700"] as const
  return (
    <View style={{ gap: 8, maxWidth: "100%" }}>
      <V.Text type="label">Font Weight</V.Text>
      <V.ToggleGroup
        label="Font Weight"
        hideLabel
        multiple={false}
        size="lg"
        variant="outline"
        value={value}
        onValueChange={set}
        options={["Light", "Normal", "Medium", "Bold"].map((label, i) => ({
          label,
          value: label.toLowerCase(),
          style: {
            height: 64,
            width: 64,
            paddingHorizontal: 0,
            paddingVertical: 0,
            borderRadius: 8,
            flexDirection: "column",
            gap: 1,
          },
          content: (
            <>
              <V.Text
                accessible={false}
                style={{ fontSize: 24, lineHeight: 27, fontWeight: weights[i] }}
              >
                Aa
              </V.Text>
              <V.Text accessible={false} type="caption">
                {label}
              </V.Text>
            </>
          ),
        }))}
      />
      <Hint>
        Use <V.Text type="metadata">font-{value[0] ?? "normal"}</V.Text> to set
        the font weight.
      </Hint>
    </View>
  )
}
const members = [
  ["Sarah Chen", "sarah.chen@example.com", "Admin"],
  ["Marcus Rodriguez", "marcus.rodriguez@example.com", "User"],
  ["Priya Patel", "priya.patel@example.com", "User"],
  ["David Kim", "david.kim@example.com", "Editor"],
].map(([name, email, role]) => ({ id: name, cells: { name, email, role } }))
function MemberTable() {
  const [ids, set] = useState(() => new Set([members[0].id]))
  return (
    <DemoFrame width={720}>
      <V.Table
        columns={[
          { key: "name", label: "Name", width: 150 },
          { key: "email", label: "Email", width: 220 },
          { key: "role", label: "Role", width: 64 },
        ]}
        rows={members}
        selection={{
          ids,
          showDefaultActions: false,
          change: (rows, checked) =>
            set((prev) => {
              const next = new Set(prev)
              for (const id of rows) {
                if (checked) next.add(id)
                else next.delete(id)
              }
              return next
            }),
        }}
      />
    </DemoFrame>
  )
}
export const groupExamples = {
  "toggle-group-outline": () => <Positions labels={["All", "Missed"]} />,
  "toggle-group-sizes": () => (
    <View style={{ gap: 16 }}>
      <Positions size="sm" />
      <Positions />
    </View>
  ),
  "toggle-group-spacing": () => <Positions size="sm" spacing={2} />,
  "toggle-group-vertical": () => <FormatGroup vertical />,
  "toggle-group-disabled": () => <FormatGroup disabled />,
  "toggle-group-font-weight-selector": FontWeights,
  "checkbox-table": MemberTable,
}
