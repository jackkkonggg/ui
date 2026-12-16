import React, { useEffect, useRef, useState } from "react"
import { colors, radii } from "@jackkkonggg/vega-tokens"
import {
  acceptOtpText,
  otpCommits,
  type InputOTPProps as InputOTPContract,
} from "@jackkkonggg/vega-ui/input-otp"
import {
  AccessibilityInfo,
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from "react-native"

import { RadioGroup, type Choice } from "./choices"
import { Button, TextField } from "./controls"
import { Progress } from "./display"
import {
  invalidOutline,
  macCursor,
  macFocusOutline,
  vegaFocusProps,
} from "./focus"
import { inputTextStyle, Text, usePalette } from "./foundations"
import { motion, useMotionLoop, useMotionValue } from "./motion"
import { NotificationViewport, type NoticePosition } from "./overlay"

export { TextField as Input }
export function Textarea(props: React.ComponentProps<typeof TextField>) {
  return (
    <TextField
      {...props}
      multiline
      style={[
        {
          minHeight: 64,
          paddingVertical: Platform.OS === "macos" ? 3 : 6,
          textAlignVertical: "top",
        },
        props.style,
      ]}
    />
  )
}
export function Field({
  label,
  description,
  error,
  children,
}: {
  label: string
  description?: string
  error?: string
  children: React.ReactNode
}) {
  const p = usePalette()
  return (
    <View style={{ gap: 12 }}>
      <Text type="label" style={{ lineHeight: 19 }}>
        {label}
      </Text>
      {children}
      {!!description && (
        <Text
          type="body-sm"
          style={{ color: p["muted-foreground"], lineHeight: 21 }}
        >
          {description}
        </Text>
      )}
      {!!error && (
        <Text
          accessibilityLiveRegion="polite"
          type="caption"
          style={{ color: p.destructive }}
        >
          {error}
        </Text>
      )}
    </View>
  )
}
export function InputGroup({
  label,
  start,
  end,
  top,
  bottom,
  hideLabel,
  containerStyle,
  wrap = false,
  ref,
  ...props
}: TextInputProps & {
  label: string
  hideLabel?: boolean
  ref?: React.Ref<TextInput>
  start?: React.ReactNode
  end?: React.ReactNode
  top?: React.ReactNode
  bottom?: React.ReactNode
  wrap?: boolean
  containerStyle?: ViewStyle
}) {
  const p = usePalette(),
    [focus, set] = useState(false),
    block = !!top || !!bottom || props.multiline
  const tint = useMotionValue(Number(focus), motion.snap)
  const editor = useRef<TextInput>(null)
  React.useImperativeHandle(ref, () => editor.current!)
  return (
    <View style={{ gap: 6 }}>
      {!hideLabel && <Text type="label">{label}</Text>}
      <Animated.View
        style={[
          {
            gap: block ? 4 : 0,
            paddingHorizontal: block ? 12 : 16,
            paddingVertical: block ? 8 : 0,
            minHeight: 38,
            justifyContent: "center",
            borderWidth: 1,
            borderColor: tint.interpolate({
              inputRange: [0, 1],
              outputRange: [p.input, p.ring],
            }),
            borderRadius: radii.md,
            backgroundColor:
              p === colors.dark
                ? tint.interpolate({
                    inputRange: [0, 1],
                    outputRange: [p.foreground + "12", p.foreground + "1a"],
                  })
                : "transparent",
          },
          containerStyle,
          macFocusOutline(focus, p.ring),
        ]}
      >
        <Pressable
          accessible={false}
          focusable={false}
          onPress={() => editor.current?.focus()}
          disabled={props.editable === false}
          style={[
            StyleSheet.absoluteFill,
            props.editable !== false && macCursor("text"),
          ]}
        />
        {top}
        <View
          pointerEvents="box-none"
          style={{
            flexDirection: "row",
            alignItems: props.multiline ? "flex-start" : "center",
            gap: wrap ? 4 : 8,
            flexWrap: wrap ? "wrap" : "nowrap",
          }}
        >
          {start}
          <TextInput
            ref={editor}
            {...props}
            {...vegaFocusProps}
            accessibilityLabel={label}
            accessibilityState={{
              ...props.accessibilityState,
              disabled:
                props.editable === false || props.accessibilityState?.disabled,
            }}
            placeholderTextColor={p["muted-foreground"]}
            selectionColor={p.ring}
            onFocus={(e) => {
              set(true)
              props.onFocus?.(e)
            }}
            onBlur={(e) => {
              set(false)
              props.onBlur?.(e)
            }}
            style={[
              {
                flex: 1,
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
          {end}
        </View>
        {bottom}
      </Animated.View>
    </View>
  )
}
function OTPCaret() {
  const p = usePalette()
  const phase = useMotionLoop(1250)
  return (
    <Animated.View
      accessible={false}
      style={{
        position: "absolute",
        width: 1,
        height: 16,
        backgroundColor: p.foreground,
        opacity: phase.interpolate({
          inputRange: [0, 0.2, 0.5, 0.7, 1],
          outputRange: [1, 1, 0, 0, 1],
        }),
      }}
    />
  )
}
/**
 * Takes the shared InputOTP root props, and draws its own slots (`groupSize`, `size`) rather than taking web's slot
 * parts. A change the text field makes is accepted as the shared model decides: a fitting edit stands, anything else
 * is cleaned as a paste or dropped whole, and a change that fills every slot commits. `label` is a native-only visible
 * label that also names the field when there's no `aria-label`.
 */
export function InputOTP({
  label,
  "aria-label": ariaLabel,
  value: controlled,
  defaultValue = "",
  onValueChange,
  onValueCommit,
  maxLength = 6,
  hideLabel = false,
  disabled = false,
  groupSize = maxLength,
  size = "default",
  pattern = "digits",
  invalid = false,
}: Omit<InputOTPContract, "children"> & {
  label?: string
  hideLabel?: boolean
  groupSize?: number
  size?: "default" | "lg"
  invalid?: boolean
}) {
  const p = usePalette(),
    [own, setOwn] = useState(defaultValue),
    value = controlled ?? own,
    [focus, set] = useState(false),
    [selection, setSelection] = useState({
      start: value.length,
      end: value.length,
    }),
    count = Math.min(12, Math.max(1, Math.trunc(maxLength)))
  const insertion = Math.min(selection.start, value.length, count - 1)
  const perGroup = Math.min(count, Math.max(1, Math.trunc(groupSize) || count))
  const groups = Array.from(
    { length: Math.ceil(count / perGroup) },
    (_, group) =>
      Array.from(
        { length: Math.min(perGroup, count - group * perGroup) },
        (_, i) => group * perGroup + i
      )
  )
  return (
    <View style={{ gap: 6, opacity: disabled ? 0.5 : 1 }}>
      {label && !hideLabel && <Text type="label">{label}</Text>}
      <View
        style={{
          position: "relative",
          alignSelf: "flex-start",
          maxWidth: "100%",
        }}
      >
        <TextInput
          {...vegaFocusProps}
          accessibilityLabel={ariaLabel ?? label}
          accessibilityState={{ disabled }}
          editable={!disabled}
          value={value}
          textContentType="oneTimeCode"
          keyboardType={pattern === "digits" ? "number-pad" : "ascii-capable"}
          autoCapitalize="none"
          autoCorrect={false}
          caretHidden
          selectionColor="transparent"
          onFocus={() => set(true)}
          onBlur={() => set(false)}
          onSelectionChange={({ nativeEvent: { selection } }) =>
            setSelection(selection)
          }
          onChangeText={(text) => {
            const next = acceptOtpText(value, text, {
              pattern,
              maxLength: count,
            })
            if (next === value) return
            if (controlled === undefined) setOwn(next)
            onValueChange?.(next)
            if (otpCommits(value, next, count)) onValueCommit?.(next)
          }}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            color: "transparent",
            backgroundColor: "transparent",
          }}
        />
        <View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          // AppKit draws a separate field editor during selection. Paint the slots above it.
          style={{
            flexDirection: "row",
            backgroundColor: p.background,
            borderRadius: radii.md,
          }}
        >
          {groups.map((indices, group) => (
            <React.Fragment key={group}>
              {group > 0 && (
                <View
                  style={{ paddingHorizontal: 6, justifyContent: "center" }}
                >
                  <Text type="body-sm">−</Text>
                </View>
              )}
              <View
                style={[
                  {
                    flexDirection: "row",
                    flexShrink: 1,
                    borderRadius: radii.md,
                  },
                  invalid && invalidOutline(p),
                ]}
              >
                {indices.map((i) => (
                  <View
                    key={i}
                    style={[
                      {
                        flexShrink: 1,
                        zIndex: focus && i === insertion ? 1 : 0,
                        width: size === "lg" ? 44 : 36,
                        minHeight: size === "lg" ? 48 : 36,
                        alignItems: "center",
                        justifyContent: "center",
                        borderWidth: 1,
                        borderLeftWidth:
                          i % perGroup && !(focus && i === insertion) ? 0 : 1,
                        borderTopLeftRadius: i % perGroup === 0 ? radii.md : 0,
                        borderBottomLeftRadius:
                          i % perGroup === 0 ? radii.md : 0,
                        borderTopRightRadius:
                          (i + 1) % perGroup === 0 || i === count - 1
                            ? radii.md
                            : 0,
                        borderBottomRightRadius:
                          (i + 1) % perGroup === 0 || i === count - 1
                            ? radii.md
                            : 0,
                        borderColor: invalid
                          ? p.destructive
                          : i === insertion && focus
                            ? p.ring
                            : p.input,
                        backgroundColor:
                          focus && i >= selection.start && i < selection.end
                            ? p.accent
                            : p === colors.dark
                              ? p.foreground + "12"
                              : "transparent",
                      },
                      focus &&
                        i === insertion &&
                        (invalid
                          ? invalidOutline(p)
                          : macFocusOutline(true, p.ring)),
                    ]}
                  >
                    <Text
                      accessible={false}
                      type="body-sm"
                      style={{
                        fontVariant: ["tabular-nums"],
                        ...(size === "lg" && { fontSize: 20, lineHeight: 28 }),
                      }}
                    >
                      {value[i] ?? " "}
                    </Text>
                    {focus && !disabled && i === insertion && !value[i] && (
                      <OTPCaret />
                    )}
                  </View>
                ))}
              </View>
            </React.Fragment>
          ))}
        </View>
      </View>
    </View>
  )
}
export function Form({
  children,
  onSubmit,
  submitLabel = "Save",
  disabled = false,
}: {
  children: React.ReactNode
  onSubmit: () => void
  submitLabel?: string
  disabled?: boolean
}) {
  return (
    <View style={{ gap: 14 }}>
      {children}
      <Button variant="primary" disabled={disabled} onPress={onSubmit}>
        {submitLabel}
      </Button>
    </View>
  )
}
export type Question = { id: string; title: string; choices: readonly Choice[] }
export function Questionnaire({
  questions,
  onComplete,
}: {
  questions: readonly Question[]
  onComplete: (answers: Record<string, string>) => void
}) {
  const [index, go] = useState(0),
    [answers, answer] = useState<Record<string, string>>({}),
    q = questions[Math.min(index, questions.length - 1)]
  if (!q) return null
  return (
    <View style={{ gap: 12 }}>
      <Text type="metadata">
        Question {Math.min(index + 1, questions.length)} of {questions.length}
      </Text>
      <Progress value={index + 1} max={questions.length} />
      <RadioGroup
        label={q.title}
        options={q.choices}
        value={answers[q.id] ?? ""}
        onValueChange={(value) =>
          answer((prev) => ({ ...prev, [q.id]: value }))
        }
      />
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Button disabled={index === 0} onPress={() => go((i) => i - 1)}>
          Back
        </Button>
        <Button
          variant="primary"
          disabled={
            !q.choices.some((c) => c.value === answers[q.id] && !c.disabled)
          }
          onPress={() =>
            index < questions.length - 1
              ? go((i) => i + 1)
              : onComplete(answers)
          }
        >
          {index === questions.length - 1 ? "Finish" : "Next"}
        </Button>
      </View>
    </View>
  )
}
export type ToastMessage = {
  id: string
  title: string
  icon?: React.ReactNode
  priority?: "polite" | "assertive"
  description?: string
  action?: { label: string; onPress: () => void }
}
export function Toast({
  message,
  onDismiss,
  duration = 5000,
  floating = false,
  variant = "toast",
  position,
}: {
  message: ToastMessage
  onDismiss: () => void
  duration?: number
  floating?: boolean
  variant?: "toast" | "sonner"
  position?: NoticePosition
}) {
  const p = usePalette(),
    dismiss = useRef(onDismiss)
  dismiss.current = onDismiss
  const [focused, focus] = useState(false),
    [stackPaused, setStackPaused] = useState(false),
    [screenReader, sr] = useState(true)
  useEffect(() => {
    let live = true
    AccessibilityInfo.isScreenReaderEnabled().then((v) => {
      if (live) sr(v)
    })
    const sub = AccessibilityInfo.addEventListener("screenReaderChanged", sr)
    return () => {
      live = false
      sub.remove()
    }
  }, [])
  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(
      [message.title, message.description].filter(Boolean).join(". ")
    )
  }, [message.id, message.title, message.description])
  useEffect(() => {
    if (duration <= 0 || focused || stackPaused || screenReader) return
    const timer = setTimeout(() => dismiss.current(), duration)
    return () => clearTimeout(timer)
  }, [message.id, duration, focused, stackPaused, screenReader])
  const content = (
    <View
      onFocus={() => focus(true)}
      onBlur={() => focus(false)}
      accessibilityLiveRegion={message.priority}
      style={{
        padding: 14,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        borderWidth: 1,
        borderColor: p.border,
        borderRadius: radii.lg,
        backgroundColor: p.popover,
      }}
    >
      {message.icon}
      <View style={{ flex: 1, gap: 3 }}>
        <Text type="label">{message.title}</Text>
        {message.description && (
          <Text type="body-sm">{message.description}</Text>
        )}
      </View>
      <View style={{ flexDirection: "row", gap: 4, alignItems: "center" }}>
        {message.action && (
          <Button
            size="sm"
            variant="outline"
            onPress={() => {
              message.action?.onPress()
              onDismiss()
            }}
          >
            {message.action.label}
          </Button>
        )}
        <Button
          size="icon-xs"
          variant="ghost"
          icon="close"
          accessibilityLabel="Dismiss notification"
          onPress={onDismiss}
        />
      </View>
    </View>
  )
  return floating ? (
    <NotificationViewport
      position={position}
      variant={variant}
      onDismiss={onDismiss}
      onPauseChange={setStackPaused}
    >
      {content}
    </NotificationViewport>
  ) : (
    content
  )
}
export function Sonner({
  messages,
  onDismiss,
}: {
  messages: readonly ToastMessage[]
  onDismiss: (id: string) => void
}) {
  return (
    <View style={{ gap: 6 }}>
      {messages.map((m) => (
        <Toast
          floating
          variant="sonner"
          key={m.id}
          message={m}
          onDismiss={() => onDismiss(m.id)}
        />
      ))}
    </View>
  )
}
