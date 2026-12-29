import { useSyncExternalStore, type ReactNode } from "react"
import TransitionView from "@jackkkonggg/vega-native/transition"
import { StyleSheet, View } from "react-native"
import { html } from "react-strict-dom"

import { useAfter } from "../framework/use-after"
import { useControlsHost } from "../host.native"
import { easeOut, toast as recipe } from "../recipes"
import { toastFace } from "./toast-face"
import type { ToastContent, ToastStore } from "./toast-store"

/**
 * React Native: the toasts in the window's corner, newest last. One keeps its room as it fades, and the others close
 * over it once it has gone.
 */
export function ToastStack<Content extends ToastContent>({
  store,
  render,
}: {
  store: ToastStore<Content>
  /** Draws a toast. `dismiss` is its close button's. */
  render: (content: Content, dismiss: () => void) => ReactNode
}) {
  const { useCompact, useOverlay } = useControlsHost()
  const { insets } = useOverlay()
  const compact = useCompact()
  const entries = useSyncExternalStore(store.subscribe, store.snapshot)
  if (entries.length === 0) return null
  const side = compact ? recipe.phoneInset : recipe.inset
  const foot = compact ? recipe.phoneBottom : recipe.inset
  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.stack,
        {
          top: insets.top,
          bottom:
            Math.max(insets.tabBar, insets.bottom, insets.keyboard) + foot,
          left: insets.left + side,
          right: insets.right + side,
        },
      ]}
    >
      {entries.map(({ id, open, content }) => (
        <ToastSlot
          key={id}
          wide={compact}
          leaving={!open}
          onExited={() => store.remove(id)}
        >
          {render(content, () => store.dismiss(id))}
        </ToastSlot>
      ))}
    </View>
  )
}

function ToastSlot({
  wide,
  leaving,
  onExited,
  children,
}: {
  /** A phone's toast fills the width between the insets. */
  wide: boolean
  leaving: boolean
  onExited: () => void
  children: ReactNode
}) {
  useAfter(leaving, recipe.exitDuration * 1000, onExited)
  return (
    <TransitionView
      layoutDuration={recipe.closeDuration * 1000}
      layoutEasing={easeOut}
      pointerEvents={leaving ? "none" : "box-none"}
      style={[styles.slot, !wide && styles.corner]}
    >
      <html.div
        style={[
          toastFace.slot,
          toastFace.gap,
          leaving ? toastFace.leaving : toastFace.shown,
        ]}
      >
        {children}
      </html.div>
    </TransitionView>
  )
}

const styles = StyleSheet.create({
  // The column fills the window's height, so a toast's own frame moves, and glides, when one above or below it goes.
  stack: {
    position: "absolute",
    justifyContent: "flex-end",
    alignItems: "flex-end",
  },
  slot: { width: "100%" },
  corner: { maxWidth: recipe.width },
})
