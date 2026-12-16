import React, { useState } from "react"
import { radii } from "@jackkkonggg/vega-tokens"
import type { BadgeProps } from "@jackkkonggg/vega-ui/badge"
import type { KbdProps } from "@jackkkonggg/vega-ui/kbd"
import type { LabelProps } from "@jackkkonggg/vega-ui/label"
import type { ProgressProps } from "@jackkkonggg/vega-ui/progress"
import type { SeparatorProps } from "@jackkkonggg/vega-ui/separator"
import type { SpinnerProps } from "@jackkkonggg/vega-ui/spinner"
import {
  Animated,
  Easing,
  I18nManager,
  ScrollView,
  View,
  type ImageSourcePropType,
  type ViewProps,
  type ViewStyle,
} from "react-native"
import Svg, { Defs, Path, Pattern, Rect } from "react-native-svg"

import { Action } from "./action"
import { Button } from "./controls"
import { Icon, Panel, Text, TextDirection, usePalette } from "./foundations"
import {
  motion,
  useMotionLoop,
  useMotionValue,
  useReducedMotion,
} from "./motion"
import { ScrollFadeView } from "./scroll-fade"

export { Panel as Card, Text as Typography }
const isTextNode = (node: React.ReactNode): node is string | number =>
  typeof node === "string" || typeof node === "number"

/** Draws each run of text in `children` through `render`, since React Native only accepts text inside `<Text>`. */
function textRuns(
  children: React.ReactNode,
  render: (text: string) => React.ReactNode
): React.ReactNode {
  const parts = React.Children.toArray(children)
  if (parts.every(isTextNode))
    return parts.length ? render(parts.join("")) : null
  return parts.map((part, index) =>
    isTextNode(part) ? (
      <React.Fragment key={"text-" + index}>
        {render(String(part))}
      </React.Fragment>
    ) : (
      part
    )
  )
}

export function Badge({
  children,
  variant = "default",
  start,
  end,
  style,
  textColor,
}: BadgeProps & {
  start?: React.ReactNode
  end?: React.ReactNode
  style?: ViewStyle
  textColor?: string
}) {
  const p = usePalette()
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
      {start}
      {textRuns(children, (text) => (
        <Text
          type="label"
          style={{
            color: textColor ?? color[variant],
            fontSize: 12,
            lineHeight: 16,
            textDecorationLine: variant === "link" ? "underline" : "none",
          }}
        >
          {text}
        </Text>
      ))}
      {end}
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
function AvatarContent({
  name,
  source,
}: {
  name: string
  source?: ImageSourcePropType
}) {
  const [loaded, setLoaded] = useState(false)
  const opacity = useMotionValue(Number(loaded), motion.snap)
  return (
    <>
      {!loaded && (
        <Text accessible={false} type="label-strong">
          {name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((word) => word[0])
            .join("")
            .toUpperCase()}
        </Text>
      )}
      {source && (
        <Animated.Image
          accessible={false}
          source={source}
          fadeDuration={0}
          onLoad={() => setLoaded(true)}
          onError={() => setLoaded(false)}
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            opacity,
          }}
        />
      )}
    </>
  )
}
export function Avatar({
  name,
  source,
  size = 40,
}: {
  name: string
  source?: ImageSourcePropType
  size?: number
}) {
  const p = usePalette()
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={name}
      style={{
        height: size,
        width: size,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: p.secondary,
        borderRadius: size / 2,
        overflow: "hidden",
      }}
    >
      <AvatarContent
        key={typeof source === "number" ? source : JSON.stringify(source)}
        name={name}
        source={source}
      />
    </View>
  )
}
export function Alert({
  title,
  children,
  icon,
  destructive = false,
  action,
  style,
  textColor,
}: {
  action?: React.ReactNode
  style?: ViewStyle
  textColor?: string
  title: string
  children?: React.ReactNode
  icon?: React.ReactNode
  destructive?: boolean
}) {
  const p = usePalette()
  return (
    <Panel
      accessibilityLiveRegion="polite"
      style={{
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 10,
        paddingHorizontal: 16,
        paddingVertical: 12,
        ...style,
      }}
    >
      {icon && <View style={{ marginTop: 2 }}>{icon}</View>}
      <View style={{ flex: 1, gap: 2 }}>
        <Text
          type="label"
          style={{
            lineHeight: 20,
            color: textColor ?? (destructive ? p.destructive : p.foreground),
          }}
        >
          {title}
        </Text>
        {typeof children === "string" ? (
          <Text
            type="body-sm"
            style={{
              lineHeight: 20,
              color:
                textColor ??
                (destructive ? p.destructive : p["muted-foreground"]),
            }}
          >
            {children}
          </Text>
        ) : (
          children
        )}
      </View>
      {action}
    </Panel>
  )
}
export function Empty({
  title,
  icon,
  media,
  style,
  description,
  children,
}: {
  style?: ViewStyle
  media?: React.ReactNode
  icon?: React.ReactNode
  title: string
  description?: string
  children?: React.ReactNode
}) {
  const p = usePalette()
  return (
    <View
      style={{
        alignItems: "center",
        paddingHorizontal: 24,
        gap: 12,
        paddingVertical: 28,
        ...style,
      }}
    >
      {media}
      {icon && (
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: radii.lg,
            backgroundColor: p.muted,
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 4,
          }}
        >
          {icon}
        </View>
      )}
      <Text
        type="label"
        style={{
          fontSize: 18,
          lineHeight: 24,
          letterSpacing: -0.45,
          textAlign: "center",
        }}
      >
        {title}
      </Text>
      {description && (
        <Text
          type="body-sm"
          style={{
            maxWidth: 320,
            color: p["muted-foreground"],
            lineHeight: 22,
            textAlign: "center",
          }}
        >
          {description}
        </Text>
      )}
      {children}
    </View>
  )
}
export function Item({
  title,
  titleContent,
  variant,
  size = "default",
  description,
  leading,
  trailing,
  onPress,
}: {
  title: string
  titleContent?: React.ReactNode
  variant?: "default" | "outline" | "muted"
  size?: "default" | "sm" | "xs"
  description?: string
  leading?: React.ReactNode
  trailing?: React.ReactNode
  onPress?: () => void
}) {
  const p = usePalette()
  const padding = size === "default" ? 16 : size === "sm" ? 12 : 10
  const look: ViewStyle | undefined = variant && {
    borderColor: variant === "outline" ? p.border : "transparent",
    borderWidth: 1,
    borderRadius: radii.lg,
    ...(variant === "muted" && { backgroundColor: p.muted + "80" }),
    gap: size === "default" ? 14 : size === "sm" ? 10 : 8,
    paddingHorizontal: padding,
    paddingVertical: padding - 2,
  }
  const content = (
    <>
      {leading}
      <View style={{ flex: 1, gap: 4 }}>
        <Text
          style={{ lineHeight: 19 }}
          type={variant ? "label" : "label-strong"}
          accessible={!onPress}
        >
          {titleContent ?? title}
        </Text>
        {description && (
          <Text
            accessible={!onPress}
            type="body-sm"
            style={{
              color: p["muted-foreground"],
              lineHeight: 21,
              ...(size === "xs" && { fontSize: 12, lineHeight: 16 }),
            }}
          >
            {description}
          </Text>
        )}
      </View>
      {trailing}
    </>
  )
  return onPress ? (
    <Action
      framed={!variant || variant === "outline"}
      style={look}
      accessibilityLabel={[title, description].filter(Boolean).join(", ")}
      onPress={onPress}
    >
      {content}
    </Action>
  ) : (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        paddingVertical: 8,
        ...look,
      }}
    >
      {content}
    </View>
  )
}
export function Kbd({
  children,
  inverse = false,
}: KbdProps & {
  inverse?: boolean
}) {
  const p = usePalette()
  return (
    <View
      style={{
        alignSelf: "center",
        alignItems: "center",
        justifyContent: "center",
        minWidth: 20,
        height: 20,
        backgroundColor: inverse ? p.background + "30" : p.muted,
        paddingHorizontal: 4,
        borderRadius: radii.sm,
      }}
    >
      {textRuns(children, (text) => (
        <Text
          type="caption"
          style={{
            color: inverse ? p.background : p["muted-foreground"],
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
export function Label({ children }: LabelProps) {
  return (
    <>
      {textRuns(children, (text) => (
        <Text type="label-strong">{text}</Text>
      ))}
    </>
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
  size = 16,
  color,
  icon = "spinner",
}: SpinnerProps & {
  size?: number
  color?: string
  icon?: "spinner" | "circle-notch"
}) {
  const phase = useMotionLoop(1000)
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
export function CodeBlock({
  code,
  language,
  onCopy,
}: {
  code: string
  language?: string
  onCopy?: (code: string) => void
}) {
  const p = usePalette()
  return (
    <Panel style={{ gap: 8, backgroundColor: p.muted }}>
      {language && <Text type="metadata">{language}</Text>}
      <ScrollFadeView horizontal>
        <Text selectable type="metadata">
          {code}
        </Text>
      </ScrollFadeView>
      {onCopy && <Button onPress={() => onCopy(code)}>Copy code</Button>}
    </Panel>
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
