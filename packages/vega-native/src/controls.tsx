import React, { createContext, useContext, useState } from "react"
import { colors, radii } from "@jackkkonggg/vega-tokens"
import {
  Animated,
  Platform,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native"
import type {
  PressableProps,
  TextInputProps,
  TextStyle,
  ViewStyle,
} from "react-native"

import {
  invalidBorder,
  invalidOutline,
  macCursor,
  macFocusOutline,
  vegaFocusProps,
} from "./focus"
import {
  Icon,
  inputTextStyle,
  Text,
  TextDirection,
  usePalette,
} from "./foundations"
import {
  AnimatedPressable,
  motion,
  useMotionValue,
  useReducedMotion,
} from "./motion"

export const JoinedButtonGroup = createContext<ViewStyle | undefined>(undefined)

type ButtonVariant =
  | "primary"
  | "default"
  | "secondary"
  | "outline"
  | "ghost"
  | "destructive"
  | "link"
type ButtonSize = "default" | "xs" | "sm" | "lg"
const buttonSizes = {
  xs: { height: 24, padding: 8, font: 12, gap: 4, icon: 12 },
  sm: { height: 32, padding: 12, font: 12, gap: 6, icon: 16 },
  default: { height: 38, padding: 14, font: 14, gap: 8, icon: 16 },
  lg: { height: 44, padding: 20, font: 16, gap: 8, icon: 16 },
}
type IconName = React.ComponentProps<typeof Icon>["name"]
export type ButtonProps = Pick<
  PressableProps,
  | "accessibilityRole"
  | "accessibilityValue"
  | "accessibilityState"
  | "disabled"
  | "onPress"
  | "onFocus"
  | "onBlur"
  | "testID"
> & {
  startIcon?: React.ReactNode
  endIcon?: React.ReactNode
  labelStyle?: TextStyle
  variant?: ButtonVariant
  ref?: React.Ref<View>
  style?: ViewStyle
} & (
    | {
        size?: ButtonSize
        children: string
        icon?: IconName
        accessibilityLabel?: string
      }
    | {
        size: "icon" | "icon-xs" | "icon-sm" | "icon-lg"
        children?: never
        icon: IconName
        accessibilityLabel: string
      }
  )

function buttonColors(
  variant: ButtonVariant,
  palette: ReturnType<typeof usePalette>,
  active: boolean
) {
  const transparent = "transparent"
  const foreground = palette.foreground
  switch (variant) {
    case "primary":
    case "default":
      return {
        background: active ? palette.primary + "cc" : palette.primary,
        border: transparent,
        text: palette["primary-foreground"],
      }
    case "secondary":
      return {
        background: foreground + (active ? "1a" : "12"),
        border: active ? palette.ring : palette.input,
        text: active ? foreground : foreground + "d9",
      }
    case "outline":
      return {
        background: active ? palette.accent : transparent,
        border: active ? palette.ring : palette.input,
        text: foreground,
      }
    case "ghost":
      return {
        background: active ? palette.accent : transparent,
        border: transparent,
        text: active ? foreground : foreground + "cc",
      }
    case "destructive": {
      const dark = palette === colors.dark
      return {
        background:
          palette.destructive +
          (active ? (dark ? "4d" : "33") : dark ? "33" : "1a"),
        border: transparent,
        // The web destructive label mixes 80% destructive with foreground in OKLab.
        text: dark ? "#f4988f" : "#8f3432",
      }
    }
    case "link":
      return {
        background: transparent,
        border: transparent,
        text: palette.primary,
      }
  }
}

export function Button({
  variant = "primary",
  size = "default",
  icon,
  startIcon,
  endIcon,
  labelStyle,
  children,
  disabled,
  onFocus,
  onBlur,
  ref,
  style,
  ...props
}: ButtonProps) {
  const palette = usePalette()
  const [focused, setFocused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [pressed, setPressed] = useState(false)
  const joined = useContext(JoinedButtonGroup)
  const iconOnly = size.startsWith("icon")
  const dimensions =
    buttonSizes[
      size === "icon" ? "default" : (size.replace("icon-", "") as ButtonSize)
    ]
  const interactive =
    !disabled && (hovered || !!props.accessibilityState?.expanded)
  const color = buttonColors(variant, palette, interactive)
  const base = buttonColors(variant, palette, false)
  const hot = buttonColors(variant, palette, true)
  const tint = useMotionValue(
    Number(!disabled && (pressed || interactive)),
    motion.snap
  )
  const reducedMotion = useReducedMotion()
  const shrink =
    !reducedMotion &&
    pressed &&
    !disabled &&
    !joined &&
    variant !== "link" &&
    props.accessibilityState?.expanded === undefined &&
    !props.accessibilityState?.busy
  const scale = useMotionValue(
    shrink ? 0.98 : 1,
    shrink ? motion.press : motion.release,
    motion.spring
  )
  const focusColor =
    variant === "destructive" ? palette.destructive : palette.ring
  const touchPadding =
    Platform.OS === "ios" ? Math.max(0, (44 - dimensions.height) / 2) : 0
  return (
    <AnimatedPressable
      {...props}
      {...vegaFocusProps}
      ref={ref}
      disabled={disabled}
      accessibilityRole={props.accessibilityRole ?? "button"}
      accessibilityLabel={props.accessibilityLabel ?? children}
      accessibilityState={{ ...props.accessibilityState, disabled: !!disabled }}
      hitSlop={touchPadding}
      onFocus={(event) => {
        setFocused(true)
        onFocus?.(event)
      }}
      onBlur={(event) => {
        setFocused(false)
        onBlur?.(event)
      }}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={[
        styles.button,
        macCursor(disabled ? "default" : "pointer"),
        {
          minHeight: dimensions.height,
          minWidth: iconOnly ? dimensions.height : undefined,
          paddingHorizontal: iconOnly ? 0 : dimensions.padding,
          gap: dimensions.gap,
          backgroundColor: tint.interpolate({
            inputRange: [0, 1],
            outputRange: [base.background, hot.background],
          }),
          borderColor: focused
            ? focusColor
            : tint.interpolate({
                inputRange: [0, 1],
                outputRange: [base.border, hot.border],
              }),
          transform: [{ scale }],
          opacity: disabled ? 0.5 : 1,
        },
        joined,
        style,
        macFocusOutline(focused && !disabled, focusColor),
      ]}
    >
      {startIcon}
      {icon && <Icon name={icon} color={color.text} size={dimensions.icon} />}
      {children && (
        <Text
          accessible={false}
          type="label"
          style={{
            color: color.text,
            fontSize: dimensions.font,
            lineHeight: Math.round(dimensions.font * 1.5),
            textAlign: "center",
            textDecorationLine:
              variant === "link" && interactive ? "underline" : "none",
            ...labelStyle,
          }}
        >
          {children}
        </Text>
      )}
      {endIcon}
    </AnimatedPressable>
  )
}

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput)

export function TextField({
  label,
  error,
  invalid = false,
  hideLabel = false,
  style,
  onFocus,
  onBlur,
  ...props
}: TextInputProps & {
  ref?: React.Ref<TextInput>
  label: string
  invalid?: boolean
  error?: string
  hideLabel?: boolean
}) {
  const palette = usePalette()
  const joined = useContext(JoinedButtonGroup)
  const direction = useContext(TextDirection)
  const hasError = invalid || !!error
  const { width } = useWindowDimensions()
  const [focused, setFocused] = useState(false)
  const tint = useMotionValue(Number(focused), motion.snap)
  return (
    <View style={styles.field}>
      {!hideLabel && (
        <Text type="label" style={{ lineHeight: 14 }}>
          {label}
        </Text>
      )}
      <AnimatedTextInput
        {...props}
        {...vegaFocusProps}
        accessibilityLabel={label}
        accessibilityHint={error ?? props.accessibilityHint}
        accessibilityState={{
          ...props.accessibilityState,
          disabled:
            props.editable === false || props.accessibilityState?.disabled,
        }}
        onFocus={(event) => {
          setFocused(true)
          onFocus?.(event)
        }}
        onBlur={(event) => {
          setFocused(false)
          onBlur?.(event)
        }}
        placeholderTextColor={palette["muted-foreground"]}
        selectionColor={palette.ring}
        style={[
          inputTextStyle(
            Platform.OS === "macos" ? "body-sm" : "body",
            props.multiline,
            width
          ),
          styles.input,
          direction && { textAlign: direction === "rtl" ? "right" : "left" },
          Platform.OS === "macos" && !props.multiline && { paddingVertical: 9 },
          {
            color: palette.foreground,
            backgroundColor:
              palette === colors.dark
                ? tint.interpolate({
                    inputRange: [0, 1],
                    outputRange: [
                      palette.foreground + "12",
                      palette.foreground + "1a",
                    ],
                  })
                : "transparent",
            borderColor: hasError
              ? invalidBorder(palette)
              : tint.interpolate({
                  inputRange: [0, 1],
                  outputRange: [palette.input, palette.ring],
                }),
          },
          hasError
            ? invalidOutline(palette)
            : macFocusOutline(focused, palette.ring),
          joined,
          style,
        ]}
      />
      {error ? (
        <Text type="caption" style={{ color: palette.destructive }}>
          {error}
        </Text>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  button: {
    alignSelf: "flex-start",
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: radii.md,

    justifyContent: "center",
    alignItems: "center",
  },
  field: { gap: 8 },
  input: {
    minHeight: 38,
    borderWidth: 1,
    borderRadius: radii.md,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
})
