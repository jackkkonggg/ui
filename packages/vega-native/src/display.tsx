import React, { useState } from "react"
import type { BadgeProps } from "@jackkkonggg/vega-ui/badge"
import type { KbdProps } from "@jackkkonggg/vega-ui/kbd"
import type { ProgressProps } from "@jackkkonggg/vega-ui/progress"
import type { SeparatorProps } from "@jackkkonggg/vega-ui/separator"
import type { SpinnerProps } from "@jackkkonggg/vega-ui/spinner"
import {
  Animated,
  Easing,
  I18nManager,
  ScrollView,
  View,
  type ViewProps,
  type ViewStyle,
} from "react-native"
import Svg, { Defs, Path, Pattern, Rect } from "react-native-svg"

import {
  Foreground,
  Icon,
  Panel,
  Text,
  TextDirection,
  textRuns,
  useForeground,
  usePalette,
} from "./foundations"
import {
  motion,
  useMotionLoop,
  useMotionValue,
  useReducedMotion,
} from "./motion"
import { useControlRadii } from "./radius"

export { Panel as Card, Text as Typography }
/** The shared Badge contract, plus native styling: `style`, and `textColor` for tinted badges. */
export function Badge({
  children,
  variant = "default",
  style,
  textColor,
  testID,
}: BadgeProps & {
  testID?: string
  style?: ViewStyle
  textColor?: string
}) {
  const p = usePalette()
  const radii = useControlRadii()
  const background = {
    default: p.primary,
    secondary: p.secondary,
    destructive: p.destructive + "26",
    outline: "transparent",
    ghost: "transparent",
    link: "transparent",
  }
  const color = {
    default: p["primary-foreground"],
    secondary: p["secondary-foreground"],
    destructive: p.destructive,
    outline: p.foreground,
    ghost: p.foreground,
    link: p.primary,
  }
  return (
    <View
      testID={testID}
      style={{
        alignSelf: "flex-start",
        minHeight: 20,
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        justifyContent: "center",
        paddingHorizontal: 8,
        borderWidth: 1,
        borderColor: variant === "outline" ? p.border : "transparent",
        backgroundColor: background[variant],
        borderRadius: radii.sm,
        ...style,
      }}
    >
      <Foreground color={textColor ?? color[variant]} iconSize={12}>
        {textRuns(children, (text) => (
          <Text
            type="label"
            style={{
              fontSize: 12,
              lineHeight: 16,
              textDecorationLine: variant === "link" ? "underline" : "none",
            }}
          >
            {text}
          </Text>
        ))}
      </Foreground>
    </View>
  )
}
export function Separator({ orientation = "horizontal" }: SeparatorProps) {
  const p = usePalette()
  const vertical = orientation === "vertical"
  return (
    <View
      style={{
        backgroundColor: p.border,
        ...(vertical
          ? { width: 1, alignSelf: "stretch" as const }
          : { height: 1 }),
      }}
    />
  )
}
export function AspectRatio({
  ratio = 16 / 9,
  children,
  style,
  ...props
}: ViewProps & { ratio?: number }) {
  return (
    <View
      {...props}
      style={[
        {
          width: "100%",
          aspectRatio: ratio > 0 ? ratio : 1,
          overflow: "hidden",
        },
        style,
      ]}
    >
      {children}
    </View>
  )
}
/** Muted, except on an inverted surface such as a tooltip, where it takes the surface's colour, as on web. */
export function Kbd({ children }: KbdProps) {
  const radii = useControlRadii()
  const p = usePalette()
  const foreground = useForeground()
  const surface = foreground?.inverse ? foreground.color.slice(0, 7) : undefined
  return (
    <View
      style={{
        alignSelf: "center",
        alignItems: "center",
        justifyContent: "center",
        minWidth: 20,
        height: 20,
        backgroundColor: surface ? surface + "30" : p.muted,
        paddingHorizontal: 4,
        borderRadius: radii.sm,
      }}
    >
      {textRuns(children, (text) => (
        <Text
          type="caption"
          style={{
            color: surface ?? p["muted-foreground"],
            fontWeight: "500",
            fontSize: 12,
            lineHeight: 16,
          }}
        >
          {text}
        </Text>
      ))}
    </View>
  )
}
export function KbdGroup({ children }: { children: React.ReactNode }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
      {children}
    </View>
  )
}
const sweepEase = Easing.bezier(0.42, 0, 0.58, 1)

function IndeterminateFill({ color }: { color: string }) {
  const reduced = useReducedMotion()
  const phase = useMotionLoop(1400, sweepEase)
  const [width, setWidth] = useState(0)
  if (reduced) {
    return (
      <Svg width="100%" height="100%" accessible={false}>
        <Defs>
          <Pattern
            id="stripes"
            width={10}
            height={10}
            patternUnits="userSpaceOnUse"
          >
            <Path
              d="M-5 5L5 -5 M0 10L10 0 M5 15L15 5"
              stroke={color}
              strokeWidth={3}
            />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#stripes)" />
      </Svg>
    )
  }
  const dir = I18nManager.isRTL ? -1 : 1
  return (
    <Animated.View
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={{
        width: "40%",
        height: "100%",
        backgroundColor: color,
        transform: [
          {
            translateX: phase.interpolate({
              inputRange: [0, 1],
              outputRange: [-width * dir, 2.5 * width * dir],
            }),
          },
        ],
      }}
    />
  )
}

export function Progress({
  value,
  max = 100,
  "aria-label": label = "Progress",
}: ProgressProps) {
  const radii = useControlRadii()
  const p = usePalette(),
    limit = Math.max(1, max),
    now = Math.max(0, Math.min(limit, value ?? 0))
  const fill = useMotionValue(now / limit, motion.ui, motion.ease, false)
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={
        value == null
          ? undefined
          : {
              min: 0,
              max: limit,
              now,
              text: Math.round((now / limit) * 100) + "%",
            }
      }
      style={{
        height: 7,
        borderRadius: radii.sm,
        overflow: "hidden",
        backgroundColor: p.secondary,
      }}
    >
      {value == null ? (
        <IndeterminateFill color={p.primary} />
      ) : (
        <Animated.View
          style={{
            width: fill.interpolate({
              inputRange: [0, 1],
              outputRange: ["0%", "100%"],
            }),
            height: "100%",
            backgroundColor: p.primary,
          }}
        />
      )}
    </View>
  )
}
export function Spinner({
  "aria-label": label = "Loading",
  size: sizeProp,
  color,
  icon = "spinner",
}: SpinnerProps & {
  size?: number
  color?: string
  icon?: "spinner" | "circle-notch"
}) {
  const phase = useMotionLoop(1000)
  const foreground = useForeground()
  const size = sizeProp ?? foreground?.iconSize ?? 16
  return (
    <Animated.View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      style={{
        width: size,
        height: size,
        transform: [
          {
            rotate: phase.interpolate({
              inputRange: [0, 1],
              outputRange: ["0deg", "360deg"],
            }),
          },
        ],
      }}
    >
      <Icon name={icon} size={size} color={color} />
    </Animated.View>
  )
}
const pulseEase = Easing.bezier(0.4, 0, 0.6, 1)
function pulse(t: number) {
  return t < 0.5 ? pulseEase(t * 2) / 2 : 0.5 + pulseEase(t * 2 - 1) / 2
}
export function Skeleton({
  width = "100%",
  height = 16,
  round,
}: {
  width?: number | `${number}%`
  height?: number
  round?: boolean
}) {
  const p = usePalette()
  const radii = useControlRadii()
  const phase = useMotionLoop(2000, pulse)
  return (
    <Animated.View
      accessible={false}
      style={{
        opacity: phase.interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: [1, 0.5, 1],
        }),
        width,
        height,
        borderRadius: round ? height / 2 : radii.sm,
        backgroundColor: p.muted,
      }}
    />
  )
}
export function ScrollArea({
  height = 200,
  children,
}: {
  height?: number
  children: React.ReactNode
}) {
  return (
    <ScrollView
      nestedScrollEnabled
      style={{ maxHeight: height }}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ gap: 5 }}
    >
      {children}
    </ScrollView>
  )
}
/** Lays out, aligns text and handles arrow keys in the given reading direction for everything inside. */
export function Direction({
  direction,
  children,
}: {
  direction: "ltr" | "rtl"
  children: React.ReactNode
}) {
  return (
    <TextDirection.Provider value={direction}>
      <View style={{ direction }}>{children}</View>
    </TextDirection.Provider>
  )
}

/** Counts retain their circular ends at every corner preset. */
export function CountBadge({
  children,
  testID,
}: {
  children: React.ReactNode
  testID?: string
}) {
  return (
    <Badge
      testID={testID}
      style={{
        alignSelf: "center",
        minHeight: 16,
        minWidth: 16,
        height: 16,
        borderRadius: 8,
        borderWidth: 0,
        paddingHorizontal: 4,
      }}
    >
      <Text
        accessible={false}
        type="label"
        style={{ fontSize: 10, lineHeight: 14, fontVariant: ["tabular-nums"] }}
      >
        {children}
      </Text>
    </Badge>
  )
}
