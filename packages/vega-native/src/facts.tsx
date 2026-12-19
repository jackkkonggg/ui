import { Children, type ReactNode } from "react"
import { View } from "react-native"

import { Text, textRuns, usePalette } from "./foundations"

/** A line of short facts. Clip the leading separator on every wrapped row. */
export function Facts({
  items,
  fontSize = 14,
  ruleColor,
  fill = false,
}: {
  items: readonly ReactNode[]
  fontSize?: number
  ruleColor?: string
  fill?: boolean
}) {
  const palette = usePalette()
  const shown = Children.toArray(items).filter((item) => item !== "")
  if (!shown.length) return null
  const inset = fontSize * 1.4 + 1
  return (
    <View style={{ minWidth: 0, overflow: "hidden", flexDirection: "row" }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          minWidth: 0,
          rowGap: 4,
          marginStart: -inset,
          ...(fill && { flexGrow: 1, flexBasis: 0, flexWrap: "wrap" }),
        }}
      >
        {shown.map((item, index) => (
          <View
            key={index}
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingStart: inset,
              maxWidth: fill ? "100%" : undefined,
            }}
          >
            <View
              style={{
                position: "absolute",
                start: fontSize * 0.7,
                width: 1,
                height: fontSize * 0.95,
                opacity: 0.3,
                backgroundColor: ruleColor ?? palette.foreground,
              }}
            />
            {textRuns(item, (text) => (
              <Text style={{ fontSize }}>{text}</Text>
            ))}
          </View>
        ))}
      </View>
    </View>
  )
}
