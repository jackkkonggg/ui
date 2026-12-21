import React from "react"
import { Animated, Easing, Platform, View } from "react-native"

import { Action } from "./action"
import { usePalette } from "./foundations"
import { motion, useMotionValue, useReducedMotion } from "./motion"
import { keyboardInput } from "./motion-input"

/** Spread on a horizontal ScrollView or FlatList. Include the trailing gap in the page width. */
export function railPagingProps(pageWidth: number) {
  return {
    snapToInterval: pageWidth,
    disableIntervalMomentum: true,
    decelerationRate: "fast",
    scrollEventThrottle: 16,
  } as const
}

/** A controlled manual pager. Page numbers start at one, as in Carousel. */
export function RailPager({
  count,
  page,
  label,
  onPageChange,
  align = "end",
}: {
  count: number
  page: number
  label: (page: number) => string
  onPageChange: (page: number, animated: boolean) => void
  align?: "center" | "end"
}) {
  const reduce = useReducedMotion()
  if (count < 2) return null
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: align === "end" ? "flex-end" : "center",
        flexWrap: "wrap",
        flexShrink: 1,
      }}
    >
      {Array.from({ length: count }, (_, i) => (
        <CarouselDash
          key={i}
          active={i + 1 === page}
          label={label(i + 1)}
          onPress={() => onPageChange(i + 1, !reduce && !keyboardInput())}
        />
      ))}
    </View>
  )
}

function CarouselDash({
  active,
  label,
  onPress,
}: {
  active: boolean
  label: string
  onPress: () => void
}) {
  const palette = usePalette()
  const [hover, setHover] = React.useState(false)
  const opacity = useMotionValue(
    hover ? 0.95 : active ? 0.85 : 0.25,
    motion.snap,
    Easing.linear
  )
  return (
    <Action
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      onPress={onPress}
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
      style={{
        minHeight: Platform.OS === "macos" ? 28 : 44,
        width: 16,
        paddingHorizontal: 0,
        borderWidth: 0,
        backgroundColor: "transparent",
        justifyContent: "center",
      }}
    >
      <Animated.View
        pointerEvents="none"
        style={{
          opacity,
          width: 12,
          height: 2,
          backgroundColor: palette.foreground,
        }}
      />
    </Action>
  )
}
