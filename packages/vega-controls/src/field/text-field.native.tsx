import { useState } from "react"
import { colors, textStyle } from "@jackkkonggg/vega-tokens"
import { Platform, StyleSheet, TextInput } from "react-native"

import { useHeld } from "../framework/use-held"
import type { TextFieldProps } from "./text-field.types"

export type { TextFieldProps }

/**
 * What React Native macOS reports for Escape in a field: AppKit's cancel, sent as a key press
 * (`RCTTextInputComponentView`'s `textInputDidCancel`) whose escape character the event emitter names `Escape`.
 */
const ESCAPE_KEY = "Escape"

/** AppKit draws a field's text this far inside the field, on both sides. */
const APPKIT_TEXT_INSET = 2

// Strict DOM drops autoFocus on native. AppKit needs the prop as the input joins its window.
export function TextField({
  value,
  onChange,
  placeholder,
  label,
  testId,
  autoFocus,
  onSubmit,
  onEscape,
  onFocusChange,
  handle,
  maxLength,
}: TextFieldProps) {
  // OverlayPortal forwards props one commit later. Echo native edits for that commit only,
  // then let the owner clear, transform or reject the input.
  const [edit, setEdit] = useState<{ before: string; text: string } | null>(
    null
  )
  useHeld(edit, () => setEdit(null))
  const [editing, setEditing] = useState(false)
  return (
    <TextInput
      {...NO_SYSTEM_RING}
      ref={handle}
      maxLength={maxLength}
      testID={testId}
      accessibilityLabel={label}
      placeholderTextColor={colors.dark["muted-foreground"]}
      selectionColor={colors.dark.ring}
      value={edit?.before === value ? edit.text : value}
      placeholder={placeholder}
      autoFocus={autoFocus}
      autoComplete="off"
      spellCheck={false}
      onChangeText={(text) => {
        setEdit({ before: value, text })
        onChange(text)
      }}
      onSubmitEditing={onSubmit}
      // AppKit needs to switch from truncation to scrolling. Let UIKit manage its paragraph while typing.
      lineBreakModeIOS={
        Platform.OS === "macos" ? (editing ? "clip" : "tail") : undefined
      }
      onFocus={() => {
        setEditing(true)
        onFocusChange?.(true)
      }}
      onBlur={() => {
        setEditing(false)
        onFocusChange?.(false)
      }}
      onKeyPress={
        onEscape === undefined
          ? undefined
          : (event) => {
              if (event.nativeEvent.key === ESCAPE_KEY) onEscape()
            }
      }
      style={styles.input}
    />
  )
}

/** The box around the field draws its ring. React Native macOS takes the prop; its types do not list it. */
const NO_SYSTEM_RING =
  Platform.OS === "macos" ? { enableFocusRing: false } : undefined

const styles = StyleSheet.create({
  input: {
    ...textStyle(Platform.OS === "macos" ? "note" : "body"),
    // An Apple editor places one line of text and its selection by the font's own metrics.
    lineHeight: undefined,
    color: colors.dark.foreground,
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 0,
    minHeight: 0,
    padding: 0,
    marginHorizontal: Platform.OS === "macos" ? -APPKIT_TEXT_INSET : 0,
  },
})
