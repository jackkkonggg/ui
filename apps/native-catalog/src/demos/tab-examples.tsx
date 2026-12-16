import React, { useState } from "react"
import {
  Icon,
  Tabs,
  TabsList,
  TabsTrigger,
  Text,
  usePalette,
} from "@jackkkonggg/vega-native"
import { radii } from "@jackkkonggg/vega-tokens"
import { View } from "react-native"

import { exampleFiles } from "../article-source"
import { SourcePanel } from "../source-panel"
import { examples, tabId, type TabExample } from "./tab-source"

function Code({ children }: { children: string }) {
  const p = usePalette()
  return (
    <Text type="metadata" style={{ fontSize: 13, backgroundColor: p.muted }}>
      {children}
    </Text>
  )
}

const descriptions: Record<string, React.ReactNode> = {
  Line: (
    <>
      Use the <Code>variant="line"</Code> prop on <Code>TabsList</Code> for a
      line style.
    </>
  ),
  Vertical: (
    <>
      Use <Code>orientation="vertical"</Code> for vertical tabs.
    </>
  ),
}

function Example({ example }: { example: TabExample }) {
  const p = usePalette()
  const [value, setValue] = useState(example.options[0].value)
  const id = tabId(example)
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
      {descriptions[example.title] && (
        <Text style={{ fontSize: 15, lineHeight: 25 }}>
          {descriptions[example.title]}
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
            orientation={example.orientation}
            value={value}
            onValueChange={setValue}
          >
            <TabsList
              testID={id}
              aria-label={example.title + " tabs"}
              variant={example.variant}
            >
              {example.options.map(({ icon, label, ...item }) => (
                <TabsTrigger key={item.value} {...item}>
                  {icon
                    ? (color) => (
                        <>
                          <Icon name={icon} color={color} size={16} />
                          {label}
                        </>
                      )
                    : label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </View>
        <SourcePanel name={id} files={exampleFiles(id)} />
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
