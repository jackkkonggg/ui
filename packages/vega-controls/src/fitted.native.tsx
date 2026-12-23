import type { ReactNode } from "react"
import { AnimatedContent, MorphIcon } from "@jackkkonggg/vega-native/controls"
import { StyleSheet, View } from "react-native"

import { useIconDefaults } from "./icon-context"

export { Facts } from "@jackkkonggg/vega-native/controls"

/** Content whose box follows its width as it changes, at the leading edge, up to `maxWidth`. */
export function Fitted({
  gap,
  maxWidth,
  children,
}: {
  gap: number
  maxWidth: number
  children: ReactNode
}) {
  return (
    <View style={styles.clip}>
      <AnimatedContent>
        <View style={[styles.content, { gap, maxWidth }]}>{children}</View>
      </AnimatedContent>
    </View>
  )
}

/** The caret that turns over as what it opens does. */
export function Caret({ open, size }: { open: boolean; size: number }) {
  const { color } = useIconDefaults()
  return <MorphIcon name="chevron" active={open} size={size} color={color} />
}

const styles = StyleSheet.create({
  clip: { flexShrink: 1, overflow: "hidden" },
  content: { flexDirection: "row", alignItems: "center" },
})
