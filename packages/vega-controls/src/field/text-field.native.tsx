import { useState } from "react"
import { Input } from "@jackkkonggg/vega-native/controls"
import { Platform } from "react-native"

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
    <Input
      ref={handle}
      maxLength={maxLength}
      variant="ghost"
      testID={testId}
      aria-label={label}
      value={edit?.before === value ? edit.text : value}
      placeholder={placeholder}
      autoFocus={autoFocus}
      autoComplete="off"
      spellCheck={false}
      onValueChange={(text) => {
        setEdit({ before: value, text })
        onChange(text)
      }}
      onSubmitEditing={onSubmit}
      // A long line ends in an ellipsis at rest. The editor scrolls it instead.
      lineBreakModeIOS={editing ? "clip" : "tail"}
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
      style={{
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
        marginHorizontal: Platform.OS === "macos" ? -APPKIT_TEXT_INSET : 0,
      }}
    />
  )
}
