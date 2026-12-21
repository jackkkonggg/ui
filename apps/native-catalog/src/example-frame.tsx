import type { ReactNode } from "react"
import { Action, Text, usePalette } from "@jackkkonggg/vega-native"
import { sharpRadii as radii } from "@jackkkonggg/vega-tokens"
import { View } from "react-native"

import { indexOf, library, type Page } from "./catalog-model"

export function ExampleFrame({
  page,
  open,
  children,
}: {
  page: Page
  open: (page: Page) => void
  children: ReactNode
}) {
  const palette = usePalette()
  return (
    <View style={{ width: "100%", maxWidth: 1536, gap: 20 }}>
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
        }}
      >
        <Action
          onPress={() => open(indexOf("Blocks"))}
          style={{ paddingHorizontal: 0 }}
        >
          <Text
            type="label"
            accessible={false}
            style={{ textDecorationLine: "underline" }}
          >
            All blocks
          </Text>
        </Action>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
          {library.Examples.map((entry) => (
            <Action
              key={entry.slug}
              testID={"example-" + entry.slug}
              active={page.slug === entry.slug}
              accessibilityState={{ selected: page.slug === entry.slug }}
              onPress={() => open(entry)}
              style={{
                minHeight: 32,
                paddingVertical: 2,
                paddingHorizontal: 11,
              }}
            >
              <Text
                accessible={false}
                type="label"
                style={{ fontSize: 12, fontWeight: "500" }}
              >
                {entry.slug === "settings" ? "Settings" : entry.title}
              </Text>
            </Action>
          ))}
        </View>
      </View>
      <View
        style={{
          borderWidth: 1,
          borderColor: palette.border,
          borderRadius: radii.lg,
          overflow: "hidden",
        }}
      >
        {children}
      </View>
    </View>
  )
}
