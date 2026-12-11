import { useState } from "react"
import {
  Action,
  ScrollFadeView,
  Text,
  usePalette,
} from "@jackkkonggg/vega-native"
import { radii } from "@jackkkonggg/vega-tokens"
import { ScrollView, StyleSheet, View } from "react-native"

import { CopyButton } from "./article-code"
import type { SourceFile } from "./article-source"

export function SourcePanel({
  files,
  name = "source",
}: {
  files: readonly SourceFile[]
  name?: string
}) {
  const p = usePalette()
  const [expanded, expand] = useState(false)
  const [selected, select] = useState(0)
  const { code } = files[selected]
  const lines = files[0].code.trimStart().split("\n").slice(0, 3)
  return (
    <View
      style={{
        backgroundColor: p.card,
        borderTopWidth: 1,
        borderColor: p.border,
      }}
    >
      {expanded && (
        <ScrollFadeView
          fadeStart={false}
          fadeEnd={false}
          horizontal
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            alignItems: "center",
            paddingLeft: 12,
            paddingRight: 44,
            gap: 6,
          }}
        >
          {files.length === 1 ? (
            <Text
              type="metadata"
              style={{
                paddingVertical: 9,
                color: p["muted-foreground"],
                fontSize: 12,
              }}
            >
              {files[0].path}
            </Text>
          ) : (
            files.map((file, index) => (
              <Action
                key={file.path}
                accessibilityRole="tab"
                accessibilityLabel={file.path}
                accessibilityState={{ selected: index === selected }}
                onPress={() => select(index)}
                style={{
                  paddingHorizontal: 6,
                  minHeight: 34,
                  borderRadius: 0,
                  borderBottomWidth: 2,
                  borderColor:
                    index === selected ? p.foreground : "transparent",
                }}
              >
                <Text
                  accessible={false}
                  type="metadata"
                  style={{
                    fontSize: 12,
                    color:
                      index === selected ? p.foreground : p["muted-foreground"],
                  }}
                >
                  {file.path}
                </Text>
              </Action>
            ))
          )}
        </ScrollFadeView>
      )}
      {expanded ? (
        <ScrollView nestedScrollEnabled style={{ maxHeight: 288 }}>
          <ScrollFadeView
            fadeStart={false}
            fadeEnd={false}
            horizontal
            contentContainerStyle={{ padding: 16, paddingRight: 38 }}
          >
            <Text
              type="metadata"
              selectable
              style={{ fontSize: 13, lineHeight: 22 }}
            >
              {code.trimEnd()}
            </Text>
          </ScrollFadeView>
        </ScrollView>
      ) : (
        <View
          pointerEvents="none"
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{
            height: 108,
            overflow: "hidden",
            paddingHorizontal: 20,
            paddingTop: 15,
          }}
        >
          {lines.map((line, i) => (
            <View
              key={i}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 16,
                opacity: [0.68, 0.38, 0.16][i],
              }}
            >
              <Text
                accessible={false}
                type="metadata"
                style={{
                  color: p["muted-foreground"],
                  lineHeight: 25,
                  width: 20,
                  textAlign: "right",
                }}
              >
                {i + 1}
              </Text>
              <Text
                accessible={false}
                type="metadata"
                numberOfLines={1}
                style={{ color: p.foreground, lineHeight: 25 }}
              >
                {line}
              </Text>
            </View>
          ))}
        </View>
      )}
      <View
        style={
          expanded
            ? { alignItems: "center", paddingVertical: 5 }
            : [
                StyleSheet.absoluteFill,
                {
                  alignItems: "center",
                  justifyContent: "center",
                  paddingBottom: 12,
                },
              ]
        }
        pointerEvents="box-none"
      >
        <Action
          framed
          testID={name === "source" ? "view-native-source" : "view-" + name}
          accessibilityState={{ expanded }}
          onPress={() => expand(!expanded)}
          style={{
            minHeight: 32,
            paddingVertical: 2,
            paddingHorizontal: 12,
            backgroundColor: p.background,
            borderRadius: radii.md,
          }}
        >
          {expanded ? "Hide Code" : "View Code"}
        </Action>
      </View>
      <View style={{ position: "absolute", right: 9, top: 9 }}>
        <CopyButton
          key={expanded ? files[selected].path : files[0].path}
          text={expanded ? code : files[0].code}
          name={name}
        />
      </View>
    </View>
  )
}
