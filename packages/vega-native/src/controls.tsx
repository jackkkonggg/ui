import React, { createContext, useContext, useRef, useState } from "react"
import { colors, radii } from "@jackkkonggg/vega-tokens"
import type {
  ButtonProps as ButtonContract,
  ButtonVariant,
} from "@jackkkonggg/vega-ui/button"
import type { InputProps as InputContract } from "@jackkkonggg/vega-ui/input"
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

import { useFieldControl } from "./field"
import {
  invalidBorder,
  invalidOutline,
  macCursor,
  macFocusOutline,
  vegaFocusProps,
} from "./focus"
import { useFocusStop } from "./focus-scope"
import {
  Foreground,
  inputTextStyle,
  Text,
  TextDirection,
  textOf,
  textRuns,
  usePalette,
} from "./foundations"
import {
  AnimatedPressable,
  motion,
  useMotionValue,
  useReducedMotion,
} from "./motion"

export const JoinedButtonGroup = createContext<ViewStyle | undefined>(undefined)
/** Buttons inside share a row, or span a column, as a dialog footer lays them out on a phone. */
export const FillButtons = createContext<"row" | "column" | undefined>(
  undefined
)

const buttonSizes = {
  xs: { height: 24, padding: 8, font: 12, gap: 4, icon: 12 },
  sm: { height: 32, padding: 12, font: 12, gap: 6, icon: 16 },
  default: { height: 38, padding: 14, font: 14, gap: 8, icon: 16 },
  lg: { height: 44, padding: 20, font: 16, gap: 8, icon: 16 },
}
/**
 * The shared Button contract, plus native extras: accessibility props for buttons that act as other roles, `style` and
 * `labelStyle`. Children compose as on web: text, icons, or both, and both take the button's colour and icon size.
 */
export type ButtonProps = ButtonContract &
  Pick<
    PressableProps,
    | "accessibilityRole"
    | "accessibilityValue"
    | "accessibilityState"
    | "onFocus"
    | "onBlur"
    | "testID"
  > & {
    labelStyle?: TextStyle
    ref?: React.Ref<View>
    style?: ViewStyle
  }

function buttonColors(
  variant: ButtonVariant,
  palette: ReturnType<typeof usePalette>,
  active: boolean
) {
  const transparent = "transparent"
  const foreground = palette.foreground
  switch (variant) {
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
  variant = "default",
  size = "default",
  labelStyle,
  children,
  disabled,
  onClick,
  "aria-label": ariaLabel,
  onFocus,
  onBlur,
  ref,
  style,
  ...props
}: ButtonProps) {
  const palette = usePalette()
  const focusRef = useFocusStop(ref, disabled)
  const [focused, setFocused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [pressed, setPressed] = useState(false)
  const joined = useContext(JoinedButtonGroup)
  const fill = useContext(FillButtons)
  const iconOnly = size.startsWith("icon")
  const dimensions =
    buttonSizes[
      size === "icon"
        ? "default"
        : (size.replace("icon-", "") as keyof typeof buttonSizes)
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
  const destructive = variant === "destructive"
  const focusColor = destructive ? palette.destructive + "66" : palette.ring
  const touchPadding =
    Platform.OS === "ios" ? Math.max(0, (44 - dimensions.height) / 2) : 0
  return (
    <AnimatedPressable
      {...props}
      {...vegaFocusProps}
      ref={focusRef}
      disabled={disabled}
      accessibilityRole={props.accessibilityRole ?? "button"}
      accessibilityLabel={ariaLabel ?? textOf(children)}
      onPress={onClick && (() => onClick())}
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
        fill && (fill === "row" ? styles.fillRow : styles.fillColumn),
        style,
        destructive && focused && !disabled && Platform.OS === "macos"
          ? invalidOutline(palette)
          : macFocusOutline(focused && !disabled, palette.ring),
      ]}
    >
      <Foreground color={color.text} iconSize={dimensions.icon}>
        {textRuns(children, (text) => (
          <Text
            accessible={false}
            type="label"
            style={{
              fontSize: dimensions.font,
              lineHeight: Math.round(dimensions.font * 1.5),
              textAlign: "center",
              textDecorationLine:
                variant === "link" && interactive ? "underline" : "none",
              ...labelStyle,
            }}
          >
            {text}
          </Text>
        ))}
      </Foreground>
    </AnimatedPressable>
  )
}

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput)

/**
 * The shared Input contract, plus the native text-entry props (`keyboardType`, `onSubmitEditing`, `multiline` and so
 * on). A visible label composes around it in a `Field`, as on web.
 */
export type InputProps = InputContract &
  Omit<
    TextInputProps,
    "value" | "defaultValue" | "onChangeText" | "placeholder" | "editable"
  > & {
    ref?: React.Ref<TextInput>
    "aria-invalid"?: boolean
  }

export function Input({
  id,
  value,
  defaultValue,
  onValueChange,
  placeholder,
  disabled = false,
  "aria-label": ariaLabel,
  "aria-invalid": ariaInvalid = false,
  style,
  onFocus,
  onBlur,
  ref,
  ...props
}: InputProps) {
  const palette = usePalette()
  const joined = useContext(JoinedButtonGroup)
  const direction = useContext(TextDirection)
  const editor = useRef<TextInput | null>(null)
  const focusRef = useFocusStop(ref, disabled)
  const field = useFieldControl(id, {
    disabled,
    activate: () => editor.current?.focus(),
  })
  const invalid = ariaInvalid || field.invalid
  const { width } = useWindowDimensions()
  const [focused, setFocused] = useState(false)
  const tint = useMotionValue(Number(focused), motion.snap)
  return (
    <AnimatedTextInput
      {...props}
      {...vegaFocusProps}
      ref={(node: TextInput | null) => {
        editor.current = node
        focusRef(node)
      }}
      value={value}
      defaultValue={defaultValue}
      onChangeText={onValueChange}
      placeholder={placeholder}
      editable={!disabled}
      accessibilityLabel={ariaLabel ?? field.label}
      accessibilityHint={field.hint ?? props.accessibilityHint}
      accessibilityState={{ ...props.accessibilityState, disabled }}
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
          borderColor: invalid
            ? invalidBorder(palette)
            : tint.interpolate({
                inputRange: [0, 1],
                outputRange: [palette.input, palette.ring],
              }),
        },
        invalid
          ? invalidOutline(palette)
          : macFocusOutline(focused, palette.ring),
        disabled && { opacity: 0.5 },
        joined,
        style,
      ]}
    />
  )
}

const styles = StyleSheet.create({
  fillRow: { flex: 1 },
  fillColumn: { alignSelf: "stretch" },
  button: {
    alignSelf: "flex-start",
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: radii.md,

    justifyContent: "center",
    alignItems: "center",
  },
  input: {
    minHeight: 38,
    borderWidth: 1,
    borderRadius: radii.md,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
})

/** Square off the inner corners of items joined into one control, as `ButtonGroup` does for buttons. */
export function joinedStyle(
  index: number,
  count: number,
  vertical: boolean
): ViewStyle {
  const before = index > 0
  const after = index < count - 1
  if (vertical)
    return {
      ...(before && {
        borderTopLeftRadius: 0,
        borderTopRightRadius: 0,
        marginTop: -1,
      }),
      ...(after && { borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }),
    }
  return {
    ...(before && {
      borderTopStartRadius: 0,
      borderBottomStartRadius: 0,
      marginStart: -1,
    }),
    ...(after && { borderTopEndRadius: 0, borderBottomEndRadius: 0 }),
  }
}
