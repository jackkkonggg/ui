import React, { useState } from "react"
import { Icon, Tabs, Text, usePalette } from "@jackkkonggg/vega-native"
import { radii } from "@jackkkonggg/vega-tokens"
import { View } from "react-native"

import { SourcePanel } from "../source-panel"

type TabExample = {
  title: string
  variant?: "line"
  orientation?: "vertical"
  description?: React.ReactNode
  options: {
    label: string
    value: string
    disabled?: boolean
    icon?: React.ComponentProps<typeof Icon>["name"]
  }[]
}

function Code({ children }: { children: string }) {
  const p = usePalette()
  return (
    <Text type="metadata" style={{ fontSize: 13, backgroundColor: p.muted }}>
      {children}
    </Text>
  )
}

const examples: TabExample[] = [
  {
    title: "Line",
    variant: "line",
    description: (
      <>
        Use the <Code>variant="line"</Code> prop on <Code>Tabs</Code> for a line
        style.
      </>
    ),
    options: [
      { value: "overview", label: "Overview" },
      { value: "analytics", label: "Analytics" },
      { value: "reports", label: "Reports" },
    ],
  },
  {
    title: "Vertical",
    orientation: "vertical",
    description: (
      <>
        Use <Code>orientation="vertical"</Code> for vertical tabs.
      </>
    ),
    options: [
      { value: "account", label: "Account" },
      { value: "password", label: "Password" },
      { value: "notifications", label: "Notifications" },
    ],
  },
  {
    title: "Disabled",
    options: [
      { value: "home", label: "Home" },
      { value: "settings", label: "Disabled", disabled: true },
    ],
  },
  {
    title: "Icons",
    options: [
      { value: "preview", label: "Preview", icon: "app-window" },
      { value: "code", label: "Code", icon: "file-code" },
    ],
  },
]

function exampleCode(example: TabExample) {
  const hasIcons = example.options.some((item) => item.icon)
  const props = [
    example.variant && '      variant="line"',
    example.orientation && '      orientation="vertical"',
  ].filter(Boolean)
  const options = example.options.map(({ label, value, disabled, icon }) => {
    const fields = [`value: "${value}"`, `label: "${label}"`]
    if (disabled) fields.push("disabled: true")
    if (icon)
      fields.push(
        `startIcon: (color) => <Icon name="${icon}" color={color} size={16} />`
      )
    return "        { " + fields.join(", ") + " },"
  })
  return [
    'import { useState } from "react"',
    "import { " +
      (hasIcons ? "Icon, Tabs" : "Tabs") +
      ' } from "@jackkkonggg/vega-native"',
    "",
    "export function " + example.title + "Tabs() {",
    '  const [value, setValue] = useState("' + example.options[0].value + '")',
    "  return (",
    "    <Tabs",
    '      label="' + example.title + ' tabs"',
    ...props,
    "      value={value}",
    "      onValueChange={setValue}",
    "      options={[",
    ...options,
    "      ]}",
    "    />",
    "  )",
    "}",
  ].join("\n")
}

function Example({ example }: { example: TabExample }) {
  const p = usePalette()
  const [value, setValue] = useState(example.options[0].value)
  const id = "tabs-" + example.title.toLowerCase()
  return (
    <View style={{ gap: 16 }}>
      <Text
        type="heading"
        testID={"heading-" + id}
        accessibilityRole="header"
        style={{ fontSize: 19, lineHeight: 26, fontWeight: "600" }}
      >
        {example.title}
      </Text>
      {example.description && (
        <Text style={{ fontSize: 15, lineHeight: 25 }}>
          {example.description}
        </Text>
      )}
      <View
        style={{
          borderWidth: 1,
          borderColor: p.border,
          borderRadius: radii.lg,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            minHeight: 288,
            justifyContent: "center",
            alignItems: "center",
            paddingHorizontal: 16,
            paddingVertical: 40,
          }}
        >
          <Tabs
            testID={id}
            label={example.title + " tabs"}
            orientation={example.orientation}
            variant={example.variant}
            value={value}
            onValueChange={setValue}
            options={example.options.map(({ icon, ...item }) => ({
              ...item,
              startIcon: icon
                ? (color) => <Icon name={icon} color={color} size={16} />
                : undefined,
            }))}
          />
        </View>
        <SourcePanel
          name={id}
          files={[{ path: id + ".tsx", code: exampleCode(example) }]}
        />
      </View>
    </View>
  )
}
export function TabsExamples() {
  return (
    <View style={{ gap: 48 }}>
      {examples.map((example) => (
        <Example key={example.title} example={example} />
      ))}
    </View>
  )
}
