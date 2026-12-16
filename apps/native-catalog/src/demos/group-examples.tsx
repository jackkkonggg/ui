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
      aria-label="Position"
      variant="outline"
      value={value}
      onValueChange={set}
      spacing={spacing}
      size={size}
    >
      {labels.map((label) => (
        <V.ToggleGroupItem
          key={label}
          value={label.toLowerCase()}
          aria-label={"Toggle " + label.toLowerCase()}
        >
          {label}
        </V.ToggleGroupItem>
      ))}
    </V.ToggleGroup>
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
      aria-label="Formatting"
      multiple
      value={value}
      onValueChange={set}
      disabled={disabled}
      variant={variant}
      orientation={vertical ? "vertical" : "horizontal"}
      spacing={vertical ? 1 : undefined}
    >
      {["bold", "italic", "underline"].map((v, i) => (
        <V.ToggleGroupItem key={v} value={v} aria-label={"Toggle " + v}>
          <DemoIcon name={names[i]} />
        </V.ToggleGroupItem>
      ))}
    </V.ToggleGroup>
  )
}
function FontWeights() {
  const [value, set] = useState(["normal"])
  const weights = ["300", "400", "500", "700"] as const
  return (
    <View style={{ gap: 8, maxWidth: "100%" }}>
      <V.Text type="label">Font Weight</V.Text>
      <V.ToggleGroup
        aria-label="Font Weight"
        size="lg"
        variant="outline"
        value={value}
        onValueChange={set}
      >
        {["Light", "Normal", "Medium", "Bold"].map((label, i) => (
          <V.ToggleGroupItem
            key={label}
            value={label.toLowerCase()}
            aria-label={label}
            style={{
              height: 64,
              width: 64,
              paddingHorizontal: 0,
              paddingVertical: 0,
              borderRadius: 8,
              flexDirection: "column",
              gap: 1,
            }}
          >
            <V.Text
              accessible={false}
              style={{ fontSize: 24, lineHeight: 27, fontWeight: weights[i] }}
            >
              Aa
            </V.Text>
            <V.Text accessible={false} type="caption">
              {label}
            </V.Text>
          </V.ToggleGroupItem>
        ))}
      </V.ToggleGroup>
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
