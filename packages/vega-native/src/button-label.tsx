import type { ReactNode } from "react"
import { Animated, Easing, View, type TextStyle } from "react-native"

import { Text, textRuns } from "./foundations"
import { motion, useMotionValue } from "./motion"

export type ButtonLabelSet =
  | { value: ReactNode; labels: readonly string[]; icon?: ReactNode }
  | { layout: "status"; value: ReactNode; icon: ReactNode; detail?: ReactNode }

/** Measure alternate labels in the first layout pass. Only the current icon and label are painted. */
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
  const { value, icon } = labelSet
  if ("layout" in labelSet) {
    const { detail } = labelSet
    const fontSize = detail == null ? 14 : 12
    return (
      <View
        style={{
          width: detail === undefined ? 148 : 192,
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
  const labels = new Set(labelSet.labels)
  if (typeof value === "string") labels.add(value)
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
      <View style={{ alignItems: "center" }}>
        {typeof value === "string"
          ? Array.from(labels, (text) => (
              <LabelChoice
                key={text}
                text={text}
                current={text === value}
                textStyle={textStyle}
              />
            ))
          : textRuns(value, (text) => (
              <Text
                accessible={false}
                type="label"
                numberOfLines={1}
                style={textStyle}
              >
                {text}
              </Text>
            ))}
        <View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{ height: 0, overflow: "hidden", opacity: 0 }}
        >
          <Text accessible={false} type="label" style={textStyle}>
            {labelSet.labels.join("\n")}
          </Text>
        </View>
      </View>
    </View>
  )
}

function LabelChoice({
  current,
  text,
  textStyle,
}: {
  current: boolean
  text: string
  textStyle: TextStyle
}) {
  const opacity = useMotionValue(Number(current), motion.snap, Easing.linear)
  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden={!current}
      importantForAccessibility={current ? "auto" : "no-hide-descendants"}
      style={{ opacity, position: current ? "relative" : "absolute" }}
    >
      <Text accessible={false} type="label" numberOfLines={1} style={textStyle}>
        {text}
      </Text>
    </Animated.View>
  )
}
