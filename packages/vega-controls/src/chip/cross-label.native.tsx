import { useState } from "react"
import TransitionView from "@jackkkonggg/vega-native/transition"
import { StyleSheet, View } from "react-native"

import { fade } from "../recipes"
import type { CrossLabelProps } from "./cross-label.types"

const SNAP_MS = fade.duration * 1000

/**
 * React Native: a label whose colour changes with the selection as the travelling mark arrives (web runs the label's
 * colour on the indicator's `ui` curve). A native text colour does not transition, so the label is drawn twice, the
 * resting colour over the selected one, and the two cross-fade on `snap`: one extra text per item of a set, never per
 * card. Given `was`, it starts where the replaced page's item stood and crosses over once on screen.
 */
export function CrossLabel({
  selected,
  was,
  render,
  keepBase,
}: CrossLabelProps) {
  const [settled, setSettled] = useState(was === undefined || was === selected)
  const shown = settled ? selected : (was ?? selected)
  return (
    <View
      style={styles.shrinks}
      onLayout={settled ? undefined : () => setSettled(true)}
    >
      <TransitionView
        keyboardInstant
        opacityDuration={SNAP_MS}
        style={{ opacity: shown && !keepBase ? 0 : 1 }}
      >
        {render(false)}
      </TransitionView>
      <TransitionView
        keyboardInstant
        opacityDuration={SNAP_MS}
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { opacity: shown ? 1 : 0 }]}
      >
        {render(true)}
      </TransitionView>
    </View>
  )
}

const styles = StyleSheet.create({ shrinks: { flexShrink: 1, minWidth: 0 } })
