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
  const tabsProps = [
    example.orientation && '      orientation="vertical"',
    "      value={value}",
    "      onValueChange={setValue}",
  ].filter(Boolean)
  const listProps = [
    '      <TabsList aria-label="' +
      example.title +
      ' tabs"' +
      (example.variant ? ' variant="line"' : "") +
      ">",
  ]
  const triggers = example.options.flatMap(
    ({ label, value, disabled, icon }) => {
      const open =
        '        <TabsTrigger value="' +
        value +
        '"' +
        (disabled ? " disabled" : "") +
        ">"
      if (!icon) return [open + label + "</TabsTrigger>"]
      return [
        open,
        "          {(color) => (",
        "            <>",
        '              <Icon name="' + icon + '" color={color} size={16} />',
        "              " + label,
        "            </>",
        "          )}",
        "        </TabsTrigger>",
      ]
    }
  )
  return [
    'import { useState } from "react"',
    "import { " +
      (hasIcons ? "Icon, " : "") +
      'Tabs, TabsList, TabsTrigger } from "@jackkkonggg/vega-native"',
    "",
    "export function " + example.title + "Tabs() {",
    '  const [value, setValue] = useState("' + example.options[0].value + '")',
    "  return (",
    "    <Tabs",
    ...tabsProps,
    "    >",
    ...listProps,
    ...triggers,
    "      </TabsList>",
    "    </Tabs>",
    "  )",
    "}",
  ].join("\n")
}
