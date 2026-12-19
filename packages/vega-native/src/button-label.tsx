import type { ReactNode } from "react"
import { View, type TextStyle } from "react-native"

import { Text, textRuns } from "./foundations"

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
  const row = { flexDirection: "row", alignItems: "center", gap } as const
  const slot =
    icon != null &&
    ({
      width: iconSize,
      height: iconSize,
      alignItems: "center",
      justifyContent: "center",
    } as const)
  return (
    <View style={{ alignItems: "center" }}>
      <View style={row}>
        {slot && <View style={slot}>{icon}</View>}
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
      <View
        pointerEvents="none"
        style={[row, { height: 0, overflow: "hidden", opacity: 0 }]}
      >
        {slot && <View style={slot} />}
        <Text accessible={false} type="label" style={textStyle}>
          {labelSet.labels.join("\n")}
        </Text>
      </View>
    </View>
  )
}
