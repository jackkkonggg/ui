import React, { createContext, use, useRef, useState } from "react"
import { colors, controlHeights } from "@jackkkonggg/vega-tokens"
import {
  acceptOtpText,
  otpCommits,
  otpFocus,
  otpFocusSelection,
  otpKey,
  otpKeys,
  type InputOTPGroupProps,
  type InputOTPProps as InputOTPContract,
  type InputOTPSlotProps,
  type OtpState,
} from "@jackkkonggg/vega-ui/input-otp"
import { Animated, TextInput, View } from "react-native"

import {
  CollectionScope,
  useCollection,
  useCollectionItem,
  useRequired,
  type Collection,
} from "./collection"
import { useDirection } from "./direction"
import { useFieldControl } from "./field"
import { invalidOutline, macFocusOutline, vegaFocusProps } from "./focus"
import { Text, usePalette } from "./foundations"
import { keyboardProps } from "./keys"
import { useMotionLoop } from "./motion"
import { useControlRadii } from "./radius"

/**
 * InputOTP as web's compound parts: one text field holds the code, and `InputOTPSlot`s only draw it. The field's
 * selection comes from the shared model (`@jackkkonggg/vega-ui/input-otp`), as on web: one slot stays selected, so
 * typing replaces it, and the arrows, Home and End move a slot at a time. A change the field makes on its own, like a
 * paste or the system's code suggestion, is accepted as the model decides, and a change that fills every slot commits.
 */
type OtpContext = {
  state: OtpState
  focused: boolean
  maxLength: number
  disabled: boolean
  invalid: boolean
  size: "default" | "lg"
}
const OtpContext = createContext<OtpContext | null>(null)
const GroupContext = createContext<Collection<number> | null>(null)

export type InputOTPProps = InputOTPContract & {
  id?: string
  "aria-invalid"?: boolean
  size?: "default" | "lg"
}

export function InputOTP({
  id,
  "aria-label": ariaLabel,
  "aria-invalid": ariaInvalid = false,
  value: controlled,
  defaultValue = "",
  onValueChange,
  onValueCommit,
  maxLength: requested = 6,
  disabled = false,
  size = "default",
  pattern = "digits",
  children,
}: InputOTPProps) {
  const maxLength = Math.min(12, Math.max(1, Math.trunc(requested)))
  const direction = useDirection()
  const options = { pattern, maxLength, direction }
  const editor = useRef<TextInput>(null)
  const field = useFieldControl(id, {
    disabled,
    activate: () => editor.current?.focus(),
  })
  const [own, setOwn] = useState(defaultValue)
  const value = controlled ?? own
  const [selection, setSelection] = useState(() =>
    otpFocusSelection(value.length, maxLength)
  )
  const [focused, setFocused] = useState(false)
  const state: OtpState = { value, selection, afterDelete: false }
  function apply(next: OtpState) {
    setSelection(next.selection)
    if (next.value === value) return
    if (controlled === undefined) setOwn(next.value)
    onValueChange?.(next.value)
    if (otpCommits(value, next.value, maxLength)) onValueCommit?.(next.value)
  }
  const invalid = ariaInvalid || field.invalid
  return (
    <OtpContext value={{ state, focused, maxLength, disabled, invalid, size }}>
      <View
        style={{
          position: "relative",
          alignSelf: "flex-start",
          maxWidth: "100%",
          opacity: disabled ? 0.5 : 1,
        }}
      >
        <TextInput
          {...vegaFocusProps}
          ref={editor}
          accessibilityLabel={ariaLabel ?? field.label}
          accessibilityHint={field.hint}
          accessibilityState={{ disabled }}
          editable={!disabled}
          value={value}
          // The field keeps a caret where the model's selection starts. A real range would draw the system's
          // selection handles over the slots on a phone; the slots draw the selection instead.
          selection={
            focused
              ? { start: selection.start, end: selection.start }
              : undefined
          }
          textContentType="oneTimeCode"
          keyboardType={pattern === "digits" ? "number-pad" : "ascii-capable"}
          autoCapitalize="none"
          autoCorrect={false}
          caretHidden
          selectionColor="transparent"
          onFocus={() => {
            setFocused(true)
            setSelection(otpFocus(value, options).selection)
          }}
          onBlur={() => setFocused(false)}
          // The field's own range selections, like select all, reach the model as web's selection changes do, so
          // the next character replaces them. Collapsed carets are the field following the model, so they're skipped.
          onSelectionChange={({ nativeEvent: { selection: range } }) => {
            if (focused && range.start !== range.end) setSelection(range)
          }}
          onChangeText={(text) => apply(typed(state, text, options))}
          {...keyboardProps([...otpKeys], (key) =>
            apply(otpKey(state, key, options))
          )}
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
          // AppKit draws a separate field editor while the field is focused. Paint the slots above it.
          style={{ flexDirection: "row", alignItems: "center" }}
        >
          {children}
        </View>
      </View>
    </OtpContext>
  )
}

/**
 * Reads a change the text field made at its caret, which sits where the model's selection starts. One character typed
 * there, or one deleted before it, goes through the model's key handling, so typing replaces the selected slot and
 * selects the next, as on web. Anything else, like a paste or an autofilled code, is accepted whole or dropped as the
 * model's paste rules decide.
 */
function typed(
  state: OtpState,
  text: string,
  options: { pattern: InputOTPContract["pattern"]; maxLength: number }
): OtpState {
  const { value, selection } = state
  const at = selection.start
  if (
    text.length === value.length + 1 &&
    text.slice(0, at) === value.slice(0, at) &&
    text.slice(at + 1) === value.slice(at)
  )
    return otpKey(state, text[at], options)
  if (
    text.length === value.length - 1 &&
    text === value.slice(0, at - 1) + value.slice(at)
  )
    return otpKey(state, "Backspace", options)
  const next = acceptOtpText(value, text, options)
  return {
    value: next,
    selection: otpFocusSelection(next.length, options.maxLength),
    afterDelete: false,
  }
}

export function InputOTPGroup({ children }: InputOTPGroupProps) {
  const radii = useControlRadii()
  const otp = useRequired(OtpContext, "InputOTPGroup", "InputOTP")
  const p = usePalette()
  const slots = useCollection<number>()
  return (
    <GroupContext value={slots}>
      <View
        style={[
          { flexDirection: "row", flexShrink: 1, borderRadius: radii.md },
          otp.invalid && invalidOutline(p),
        ]}
      >
        <CollectionScope collection={slots}>{children}</CollectionScope>
      </View>
    </GroupContext>
  )
}

export function InputOTPSlot({ index }: InputOTPSlotProps) {
  const radii = useControlRadii()
  const otp = useRequired(OtpContext, "InputOTPSlot", "InputOTP")
  const group = use(GroupContext)
  useCollectionItem(group?.registry, String(index), index)
  const p = usePalette()
  const { value, selection } = otp.state
  const first = !group || group.items[0] === index
  const last = !group || group.items.at(-1) === index
  const active =
    otp.focused &&
    (selection.start === selection.end
      ? index === selection.start
      : index >= selection.start && index < selection.end)
  const slot = controlHeights[otp.size]
  return (
    <View
      style={[
        {
          flexShrink: 1,
          zIndex: active ? 1 : 0,
          width: slot,
          minHeight: slot,
          alignItems: "center",
          justifyContent: "center",
          borderWidth: 1,
          borderLeftWidth: first || active ? 1 : 0,
          marginLeft: !first && active ? -1 : 0,
          borderTopLeftRadius: first ? radii.md : 0,
          borderBottomLeftRadius: first ? radii.md : 0,
          borderTopRightRadius: last ? radii.md : 0,
          borderBottomRightRadius: last ? radii.md : 0,
          borderColor: otp.invalid ? p.destructive : active ? p.ring : p.input,
          backgroundColor:
            p === colors.dark ? p.foreground + "12" : p.background,
        },
        active &&
          (otp.invalid ? invalidOutline(p) : macFocusOutline(true, p.ring)),
      ]}
    >
      <Text
        accessible={false}
        type="body-sm"
        style={{
          fontVariant: ["tabular-nums"],
          ...(otp.size === "lg" && { fontSize: 20, lineHeight: 28 }),
        }}
      >
        {value[index] ?? " "}
      </Text>
      {active && !otp.disabled && !value[index] && <OTPCaret />}
    </View>
  )
}

export function InputOTPSeparator() {
  return (
    <View style={{ paddingHorizontal: 6, justifyContent: "center" }}>
      <Text type="body-sm">−</Text>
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
