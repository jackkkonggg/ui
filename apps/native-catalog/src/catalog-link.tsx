import { useState } from "react"
import { Action, usePalette, useMotionValue } from "@jackkkonggg/vega-native"
import { Animated } from "react-native"

export function CatalogLink({
  label,
  selected,
  id,
  choose,
  variant,
}: {
  label: string
  selected: boolean
  id: string
  variant: "gallery" | "section" | "nested"
  choose: () => void
}) {
  const gallery = variant === "gallery"
  const p = usePalette()
  const [hover, setHover] = useState(false)
  const amount = useMotionValue(Number(selected || hover), 150)
  return (
    <Action
      testID={id}
      accessibilityLabel={label}
      accessibilityRole="link"
      accessibilityState={{ selected }}
      focusOnPress
      onPress={choose}
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
      style={{
        backgroundColor: "transparent",
        borderWidth: 0,
        paddingHorizontal: gallery ? 16 : 0,
        ...(variant === "nested" && { paddingLeft: 16 }),
        minHeight: 28,
        paddingVertical: 0,
      }}
    >
      <Animated.Text
        accessible={false}
        style={{
          fontFamily: "Onest",
          fontWeight: gallery || selected ? "500" : "400",
          fontSize: gallery ? 16 : 12.8,
          lineHeight: gallery ? 24 : 20,
          ...(!gallery && { flexShrink: 1 }),
          color: amount.interpolate({
            inputRange: [0, 1],
            outputRange: [
              p["muted-foreground"],
              gallery ? p.primary : p.foreground,
            ],
          }),
        }}
      >
        {label}
      </Animated.Text>
    </Action>
  )
}
