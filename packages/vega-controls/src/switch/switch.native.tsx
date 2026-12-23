import { useState } from "react"
import { recordPress } from "@jackkkonggg/vega-native/controls"
import { Pressable, StyleSheet } from "react-native"

import { toggle as recipe } from "../recipes"
import { SwitchFace } from "./switch-face"
import type { SwitchProps } from "./switch.types"

export { SwitchSkeleton } from "./switch-face"
export type { SwitchProps }

/** React Native's press and focus around the shared face. */
export function Switch({ checked, onToggle, label, disabled }: SwitchProps) {
  const [focused, setFocused] = useState(false)
  // Only the keyboard focuses a switch here.
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked, disabled: !!disabled }}
      disabled={disabled}
      hitSlop={recipe.reach}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onPress={(event) => {
        recordPress(event)
        onToggle()
      }}
      style={styles.host}
    >
      <SwitchFace checked={checked} disabled={disabled} focused={focused} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  host: { alignSelf: "center", cursor: "pointer" },
})
