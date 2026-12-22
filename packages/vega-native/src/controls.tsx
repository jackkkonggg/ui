import React, {
  createContext,
  useContext,
  useImperativeHandle,
  useRef,
  useState,
} from "react"
import {
  colors,
  controlHeights,
  controlPadding,
} from "@jackkkonggg/vega-tokens"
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

import { AnimatedContent } from "./animated-size"
import { ButtonLabel, type ButtonLabelSet } from "./button-label"
import { useFieldControl } from "./field"
import {
  invalidBorder,
  invalidOutline,
  macCursor,
  macFocusOutline,
  scaleAlpha,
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
import { useJoinedStroke, useSplitHalf } from "./joined-edge"
import {
  AnimatedPressable,
  motion,
  useMotionValue,
  usePressFeedback,
  usePressScale,
} from "./motion"
import { recordPress } from "./motion-input"
import { ProgressFill } from "./progress-fill"
import { useControlRadii } from "./radius"

export const JoinedButtonGroup = createContext<ViewStyle | undefined>(undefined)
/** Buttons inside share a row, or span a column, as a dialog footer lays them out on a phone. */
export const FillButtons = createContext<"row" | "column" | undefined>(
  undefined
)

export const controlHeight = (size: number) =>
  Platform.OS === "ios" ? Math.max(controlHeights.lg, size) : size

/** One size recipe for buttons and toggles. */
export const controlSizes = {
  xs: {
    height: controlHeights.xs,
    padding: controlPadding.xs,
    font: 12,
    gap: 4,
    icon: 12,
  },
  sm: {
    height: controlHeights.sm,
    padding: controlPadding.sm,
    font: 12,
    gap: 6,
    icon: 16,
  },
  default: {
    height: controlHeights.default,
    padding: controlPadding.default,
    font: 14,
    gap: 8,
    icon: 16,
  },
  lg: {
    height: controlHeights.lg,
    padding: controlPadding.lg,
    font: 16,
    gap: 8,
    icon: 20,
  },
}
/**
 * The shared Button contract, plus native extras: accessibility props for buttons that act as other roles, `style` and
 * `labelStyle`. Children compose as on web: text, icons, or both, and both take the button's colour and icon size.
 */
export type ButtonProps = Omit<ButtonContract, "variant"> &
  Pick<
    PressableProps,
    | "accessibilityRole"
    | "accessibilityValue"
    | "accessibilityState"
    | "onHoverIn"
    | "onFocus"
    | "onBlur"
    | "testID"
  > & {
    /** Overlay buttons darken the artwork beneath them in dark mode. */
    variant?: ButtonVariant | "overlay"
    /** An action inside a coloured notice: the notice's own colour, in place of the variant's. */
    signal?: { text: string; fill: string; activeFill: string }
    labelStyle?: TextStyle
    labelSet?: ButtonLabelSet
    /** Keep the same measured content in place while waiting. */
    pending?: boolean
    autoFocus?: boolean
    active?: boolean
    /** False keeps navigation still. Use press for actions that should not grow on hover. */
    pressFeedback?: boolean | "press"
    ref?: React.Ref<View>
    style?: ViewStyle
  }

function buttonColors(
  variant: NonNullable<ButtonProps["variant"]>,
  palette: ReturnType<typeof usePalette>,
  active: boolean,
  signal: ButtonProps["signal"]
) {
  const transparent = "transparent"
  if (signal)
    return {
      background: active ? signal.activeFill : signal.fill,
      border: transparent,
      text: signal.text,
    }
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
        background: foreground + (active ? "26" : "1a"),
        border: transparent,
        text: foreground,
      }
    case "overlay":
      return {
        background: scaleAlpha(palette.background, active ? 0.78 : 0.58),
        border: scaleAlpha(foreground, active ? 0.45 : 0.16),
        text: foreground,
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

export function Button(props: ButtonProps) {
  return <ButtonFace {...props} />
}

export function ProgressButton({
  progress,
  ...props
}: ButtonProps & { progress: number }) {
  return <ButtonFace {...props} progress={progress} />
}

function ButtonFace({
  progress,
  signal,
  variant = "default",
  size = "default",
  labelStyle,
  labelSet,
  pending = false,
  autoFocus = false,
  active = false,
  pressFeedback = true,
  onHoverIn,
  children,
  disabled: disabledProp,
  onClick,
  "aria-label": ariaLabel,
  onFocus,
  onBlur,
  ref,
  style,
  ...props
}: ButtonProps & { progress?: number }) {
  const palette = usePalette()
  const radii = useControlRadii()
  const disabled = pending || disabledProp
  const focusRef = useFocusStop(ref, disabled, autoFocus)
  const [focused, setFocused] = useState(false)
  const { hovered, pressed, handlers } = usePressFeedback({ onHoverIn })
  const joined = useContext(JoinedButtonGroup)
  const fill = useContext(FillButtons)
  const iconOnly = size.startsWith("icon")
  const dimensions =
    controlSizes[
      size === "icon"
        ? "default"
        : (size.replace("icon-", "") as keyof typeof controlSizes)
    ]
  const interactive =
    !disabled && (active || hovered || !!props.accessibilityState?.expanded)
  const trailing = joined?.marginStart !== undefined
  const outlined = variant === "outline" || variant === "overlay"
  const color = buttonColors(variant, palette, interactive, signal)
  const base = buttonColors(variant, palette, false, signal)
  const hot = buttonColors(variant, palette, true, signal)
  const stroke = useJoinedStroke(
    outlined,
    interactive || pressed || focused,
    hot.border
  )
  const tint = useMotionValue(
    disabled
      ? 0
      : pressed && variant === "secondary"
        ? 2
        : Number(pressed || interactive),
    motion.snap
  )
  const scale = usePressScale(
    !joined && !!pressFeedback && pressed && !disabled,
    !joined &&
      pressFeedback === true &&
      hovered &&
      !disabled &&
      variant !== "link",
    props.accessibilityState
  )
  useSplitHalf(hovered && !disabled, pending, props.accessibilityState)
  const destructive = variant === "destructive"
  const focusColor = destructive ? palette.destructive + "66" : palette.ring
  const target = controlHeight(dimensions.height)
  const textStyle: TextStyle = {
    fontSize: dimensions.font,
    lineHeight: Math.round(dimensions.font * 1.5),
    textAlign: "center",
    textDecorationLine:
      variant === "link" && interactive ? "underline" : "none",
    ...labelStyle,
  }
  const face = textRuns(children, (text) => (
    <Text accessible={false} type="label" style={textStyle}>
      {text}
    </Text>
  ))
  const content = (
    <Foreground color={color.text} iconSize={dimensions.icon}>
      {labelSet && (
        <ButtonLabel
          labelSet={labelSet}
          textStyle={textStyle}
          gap={dimensions.gap}
          iconSize={dimensions.icon}
        />
      )}
      {labelSet || iconOnly ? (
        face
      ) : (
        <AnimatedContent gap={dimensions.gap}>{face}</AnimatedContent>
      )}
    </Foreground>
  )
  return (
    <AnimatedPressable
      {...props}
      {...vegaFocusProps}
      ref={focusRef}
      disabled={disabled}
      accessibilityRole={props.accessibilityRole ?? "button"}
      accessibilityLabel={ariaLabel ?? textOf(labelSet?.value ?? children)}
      onPress={
        onClick &&
        ((event) => {
          recordPress(event)
          onClick()
        })
      }
      accessibilityState={{ ...props.accessibilityState, disabled: !!disabled }}
      onFocus={(event) => {
        setFocused(true)
        onFocus?.(event)
      }}
      onBlur={(event) => {
        setFocused(false)
        onBlur?.(event)
      }}
      {...handlers}
      style={[
        styles.button,
        macCursor(disabled ? "default" : "pointer"),
        {
          borderRadius: radii.md,
          minHeight: target,
          minWidth: iconOnly ? target : controlHeight(24),
          paddingHorizontal: iconOnly ? 0 : dimensions.padding,
          gap: dimensions.gap,
          backgroundColor: tint.interpolate({
            inputRange: [0, 1, 2],
            outputRange: [
              base.background,
              hot.background,
              variant === "secondary"
                ? palette.foreground + "33"
                : hot.background,
            ],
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
        trailing &&
        !focused &&
        (variant === "default" || variant === "secondary")
          ? {
              borderStartColor: scaleAlpha(
                color.text,
                interactive ? 0.45 : 0.25
              ),
            }
          : undefined,
        stroke,
        joined &&
          !outlined &&
          (interactive || pressed || focused) && { zIndex: 1 },
        fill && (fill === "row" ? styles.fillRow : styles.fillColumn),
        style,
        pending && {
          backgroundColor: palette.muted,
          borderColor: "transparent",
          opacity: 1,
        },
        destructive && focused && !disabled && Platform.OS === "macos"
          ? invalidOutline(palette)
          : macFocusOutline(focused && !disabled, palette.ring),
      ]}
    >
      {progress !== undefined && !pending && (
        <ProgressFill
          progress={progress}
          color={color.text}
          style={{ position: "absolute", bottom: 0, start: 0, height: 2 }}
        />
      )}
      {pending ? (
        <View
          pointerEvents="none"
          style={{
            flexDirection: "row",
            alignItems: "center",
            opacity: 0,
            gap: dimensions.gap,
          }}
        >
          {content}
        </View>
      ) : (
        content
      )}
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
    /** A search bar or input group supplies its own frame and focus treatment. */
    variant?: "default" | "ghost"
    ref?: React.Ref<TextInput>
    "aria-invalid"?: boolean
  }

export function Input({
  id,
  variant = "default",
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
  const radii = useControlRadii()
  const joined = useContext(JoinedButtonGroup)
  const direction = useContext(TextDirection)
  const editor = useRef<TextInput | null>(null)
  const focusRef = useFocusStop(ref, disabled)
  // Animated can reattach its merged ref on a colour change. Keep the field registered across focus and blur.
  useImperativeHandle(focusRef, () => editor.current!, [])
  const field = useFieldControl(id, {
    disabled,
    activate: () => editor.current?.focus(),
  })
  const invalid = ariaInvalid || field.invalid
  const { width } = useWindowDimensions()
  const [focused, setFocused] = useState(false)
  const stroke = useJoinedStroke(variant !== "ghost", focused, palette.ring)
  const tint = useMotionValue(Number(focused), motion.snap)
  return (
    <AnimatedTextInput
      {...props}
      {...vegaFocusProps}
      ref={editor}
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
      placeholderTextColor={
        props.placeholderTextColor ?? palette["muted-foreground"]
      }
      selectionColor={palette.ring}
      style={[
        inputTextStyle(
          Platform.OS === "macos" ? "body-sm" : "body",
          props.multiline,
          width
        ),
        styles.input,
        { borderRadius: radii.md },
        direction && { textAlign: direction === "rtl" ? "right" : "left" },
        Platform.OS === "macos" && !props.multiline && { paddingVertical: 8 },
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
        stroke,
        variant === "ghost" && styles.embedded,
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

    justifyContent: "center",
    alignItems: "center",
  },
  embedded: {
    minHeight: 0,
    paddingHorizontal: 0,
    paddingVertical: 0,
    borderWidth: 0,
    outlineWidth: 0,
    backgroundColor: "transparent",
  },
  input: {
    minHeight: controlHeight(controlHeights.default),
    borderWidth: 1,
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
    alignSelf: "stretch",
    ...(before && {
      borderTopStartRadius: 0,
      borderBottomStartRadius: 0,
      marginStart: -1,
    }),
    ...(after && { borderTopEndRadius: 0, borderBottomEndRadius: 0 }),
  }
}
