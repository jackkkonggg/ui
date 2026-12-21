import React from "react"
import { View, type TextStyle } from "react-native"

import { AnimatedContent } from "./animated-size"
import { Text, textRuns } from "./foundations"

export type ButtonLabelSet =
  | {
      value: React.ReactNode
      labels?: readonly string[]
      icon?: React.ReactNode
    }
  | {
      layout: "status"
      value: React.ReactNode
      icon: React.ReactNode
      detail?: React.ReactNode
    }

export function ButtonLabel({
  labelSet,
  gap,
  iconSize,
  textStyle,
}: {
  labelSet: ButtonLabelSet
  gap: number
  iconSize: number
  textStyle: TextStyle
}) {
  return (
    <AnimatedContent gap={gap}>
      <ActionFace {...{ labelSet, gap, iconSize, textStyle }} />
    </AnimatedContent>
  )
}

function ActionFace({
  labelSet,
  gap,
  iconSize,
  textStyle,
}: Parameters<typeof ButtonLabel>[0]) {
  const { value, icon } = labelSet
  if ("layout" in labelSet) {
    const { detail } = labelSet
    const fontSize = detail == null ? 14 : 12
    return (
      <View
        style={{
          maxWidth: detail === undefined ? 148 : 192,
          height: 32,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap,
        }}
      >
        <View
          style={{
            width: 28,
            height: 28,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {icon}
        </View>
        <View style={{ flexShrink: 1, alignItems: "center" }}>
          {textRuns(value, (text) => (
            <Text
              accessible={false}
              type="label"
              numberOfLines={detail == null ? 2 : 1}
              style={{
                fontSize,
                lineHeight: 16,
                textAlign: "center",
                fontVariant: ["tabular-nums"],
              }}
            >
              {text}
            </Text>
          ))}
          {textRuns(detail, (text) => (
            <Text
              accessible={false}
              type="label"
              numberOfLines={1}
              style={{ fontSize: 12, lineHeight: 16, opacity: 0.75 }}
            >
              {text}
            </Text>
          ))}
        </View>
      </View>
    )
  }
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap }}>
      {icon != null && (
        <View
          style={{
            width: iconSize,
            height: iconSize,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {icon}
        </View>
      )}
      {textRuns(value, (text) => (
        <Text
          accessible={false}
          type="label"
          numberOfLines={1}
          style={textStyle}
        >
          {text}
        </Text>
      ))}
    </View>
  )
}
