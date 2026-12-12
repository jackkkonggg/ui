import type { Icon } from "@jackkkonggg/vega-native"

export type TabExample = {
  title: string
  variant?: "line"
  orientation?: "vertical"
  options: {
    label: string
    value: string
    disabled?: boolean
    icon?: React.ComponentProps<typeof Icon>["name"]
  }[]
}

export const examples: TabExample[] = [
  {
    title: "Line",
    variant: "line",
    options: [
      { value: "overview", label: "Overview" },
      { value: "analytics", label: "Analytics" },
      { value: "reports", label: "Reports" },
    ],
  },
  {
    title: "Vertical",
    orientation: "vertical",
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

export function tabId(example: TabExample) {
  return "tabs-" + example.title.toLowerCase()
}

export function exampleCode(example: TabExample) {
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
