import React, {
  createContext,
  isValidElement,
  use,
  useImperativeHandle,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { colors, controlHeights } from "@jackkkonggg/vega-tokens"
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from "react-native"

import { controlHeight, Button, type ButtonProps } from "./controls"
import { useFieldControl } from "./field"
import { macCursor, macFocusOutline, vegaFocusProps } from "./focus"
import {
  Foreground,
  inputTextStyle,
  Text,
  textRuns,
  usePalette,
} from "./foundations"
import { motion, useMotionValue } from "./motion"
import { useControlRadii } from "./radius"

type Align = "inline-start" | "inline-end" | "block-start" | "block-end"
type GroupState = {
  setFocused: (focused: boolean) => void
  focusInput: () => void
  register: (input: TextInput | null) => void
  disabled: boolean
}
const GroupContext = createContext<GroupState | null>(null)

/**
 * A text field framed with addons, built from web's parts: `InputGroupInput` or `InputGroupTextarea`, and
 * `InputGroupAddon`s placed by `align` wherever they sit among the children, as web's flex `order` places them.
 */
export function InputGroup({
  children,
  disabled = false,
  restingBorderColor,
  style,
}: {
  children: ReactNode
  disabled?: boolean
  restingBorderColor?: string
  style?: ViewStyle
}) {
  const radii = useControlRadii()
  const p = usePalette()
  const [focused, setFocused] = useState(false)
  const tint = useMotionValue(Number(focused), motion.snap)
  const input = useRef<TextInput | null>(null)
  const slots: Record<Align | "main", ReactNode[]> = {
    "block-start": [],
    "inline-start": [],
    main: [],
    "inline-end": [],
    "block-end": [],
  }
  React.Children.forEach(children, (child) => {
    const align =
      isValidElement<{ align?: Align }>(child) && child.type === InputGroupAddon
        ? (child.props.align ?? "inline-start")
        : "main"
    slots[align].push(child)
  })
  const block = slots["block-start"].length + slots["block-end"].length > 0
  return (
    <GroupContext
      value={{
        setFocused,
        focusInput: () => input.current?.focus(),
        register: (node) => {
          input.current = node
        },
        disabled,
      }}
    >
      <Animated.View
        style={[
          {
            gap: block ? 4 : 0,
            paddingHorizontal: 12,
            paddingVertical: block ? 8 : 0,
            minHeight: controlHeight(controlHeights.default),
            justifyContent: "center",
            borderWidth: 1,
            borderColor: tint.interpolate({
              inputRange: [0, 1],
              outputRange: [restingBorderColor ?? p.input, p.ring],
            }),
            borderRadius: radii.md,
            opacity: disabled ? 0.5 : 1,
            backgroundColor:
              p === colors.dark
                ? tint.interpolate({
                    inputRange: [0, 1],
                    outputRange: [p.foreground + "12", p.foreground + "1a"],
                  })
                : "transparent",
          },
          style,
          macFocusOutline(focused, p.ring),
        ]}
      >
        <Pressable
          accessible={false}
          focusable={false}
          onPress={() => input.current?.focus()}
          disabled={disabled}
          style={[StyleSheet.absoluteFill, !disabled && macCursor("text")]}
        />
        {slots["block-start"]}
        <View
          pointerEvents="box-none"
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            flexWrap: "wrap",
          }}
        >
          {slots["inline-start"]}
          {slots.main}
          {slots["inline-end"]}
        </View>
        {slots["block-end"]}
      </Animated.View>
    </GroupContext>
  )
}

const useGroup = (part: string) => {
  const group = use(GroupContext)
  if (!group) throw new Error(`${part} must be inside InputGroup.`)
  return group
}

type InputGroupInputProps = Omit<TextInputProps, "editable"> & {
  /** Links the field to a `FieldLabel` or `Label` whose `htmlFor` matches. */
  id?: string
  disabled?: boolean
  "aria-label"?: string
  onValueChange?: (value: string) => void
  ref?: React.Ref<TextInput>
}

export function InputGroupInput({
  id,
  disabled,
  "aria-label": ariaLabel,
  onValueChange,
  onChangeText,
  ref,
  ...props
}: InputGroupInputProps) {
  const p = usePalette()
  const group = useGroup("InputGroupInput")
  const editor = useRef<TextInput>(null)
  useImperativeHandle(ref, () => editor.current!)
  const blocked = disabled ?? group.disabled
  const field = useFieldControl(id, {
    disabled: blocked,
    activate: () => editor.current?.focus(),
  })
  return (
    <TextInput
      ref={(node) => {
        editor.current = node
        group.register(node)
      }}
      {...props}
      {...vegaFocusProps}
      editable={!blocked}
      accessibilityLabel={ariaLabel ?? field.label}
      accessibilityHint={field.hint}
      accessibilityState={{ ...props.accessibilityState, disabled: blocked }}
      placeholderTextColor={p["muted-foreground"]}
      selectionColor={p.ring}
      onChangeText={(text) => {
        onChangeText?.(text)
        onValueChange?.(text)
      }}
      onFocus={(e) => {
        group.setFocused(true)
        props.onFocus?.(e)
      }}
      onBlur={(e) => {
        group.setFocused(false)
        props.onBlur?.(e)
      }}
      style={[
        {
          flexGrow: 1,
          flexShrink: 1,
          flexBasis: 48,
          minWidth: 48,
          ...inputTextStyle("body-sm", props.multiline),
          height: props.multiline
            ? 64
            : Platform.OS === "macos"
              ? undefined
              : 36,
          paddingVertical: props.multiline ? 4 : 0,
          paddingHorizontal: 0,
          color: p.foreground,
          textAlignVertical: props.multiline ? "top" : "center",
        },
        props.style,
      ]}
    />
  )
}

export function InputGroupTextarea(props: InputGroupInputProps) {
  return <InputGroupInput {...props} multiline />
}

/** Content beside or above the field: an icon, text or button. Pressing it focuses the field, as on web. */
export function InputGroupAddon({
  children,
  style,
}: {
  align?: Align
  children?: ReactNode
  style?: ViewStyle
}) {
  const p = usePalette()
  const group = useGroup("InputGroupAddon")
  return (
    <Foreground color={p["muted-foreground"]} iconSize={16}>
      <Pressable
        accessible={false}
        focusable={false}
        onPress={group.focusInput}
        style={[
          { flexDirection: "row", alignItems: "center", gap: 8 },
          macCursor("text"),
          style,
        ]}
      >
        {textRuns(children, (run) => (
          <InputGroupText>{run}</InputGroupText>
        ))}
      </Pressable>
    </Foreground>
  )
}

export function InputGroupText({ children }: { children?: ReactNode }) {
  const p = usePalette()
  return (
    <Text type="body-sm" style={{ color: p["muted-foreground"] }}>
      {children}
    </Text>
  )
}

export function InputGroupButton({
  variant = "ghost",
  size = "xs",
  ...props
}: ButtonProps) {
  return (
    <Button variant={variant} size={size} pressFeedback={false} {...props} />
  )
}
