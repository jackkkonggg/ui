import { useState } from "react"
import TransitionView from "@jackkkonggg/vega-native/transition"
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native"
import { css, html } from "react-strict-dom"

import { FocusPanel } from "../focus-panel.native"
import { useAfter } from "../framework/use-after"
import { useControlsHost } from "../host.native"
import { notePress } from "../key-press.native"
import { layers } from "../layers"
import { useOpenState } from "../open-state"
import { usePresence } from "../presence"
import { easeOut, drawer as recipe } from "../recipes"
import { drawerFace, drawerScrim } from "./drawer-face"
import type { DrawerProps } from "./drawer.types"

export type { DrawerProps }

/** React Native: the shared drawer face in the window's overlay layer. It has the keyboard while it is open. */
export function Drawer(props: DrawerProps) {
  const { OverlayPortal } = useControlsHost()
  const [open, setOpen] = useOpenState(props)
  const presence = usePresence(open)
  if (!presence.mounted) return null
  return (
    <OverlayPortal>
      <DrawerLayer
        {...props}
        leaving={presence.leaving}
        onExited={presence.exited}
        onClose={() => setOpen(false)}
      />
    </OverlayPortal>
  )
}

function DrawerLayer({
  title,
  tone = "page",
  testId,
  children,
  leaving,
  onExited,
  onClose,
}: DrawerProps & {
  leaving: boolean
  onExited: () => void
  onClose: () => void
}) {
  const { useOverlay, useCloseOnNavigation } = useControlsHost()
  const { insets, log } = useOverlay()
  const window = useWindowDimensions()
  const width =
    tone === "player" ? Math.min(recipe.width, window.width) : window.width
  // Laid out beside the window first, so its first frame there is the one it slides from.
  const [entered, setEntered] = useState(false)
  useAfter(leaving, recipe.exitDuration * 1000, onExited)

  const close = (how: string) => {
    if (leaving) return
    log(`drawer close ${how}`)
    onClose()
  }
  const closeOnNavigation = useCloseOnNavigation(() => close("navigation"))
  return (
    <View
      ref={closeOnNavigation}
      style={StyleSheet.absoluteFill}
      pointerEvents={leaving ? "none" : "box-none"}
    >
      {tone === "player" && (
        <TransitionView
          startingOpacity={0}
          opacityDuration={recipe.scrimDuration * 1000}
          style={[StyleSheet.absoluteFill, { opacity: leaving ? 0 : 1 }]}
        >
          <html.div style={[layers.fill, drawerScrim]} />
          <Pressable
            accessible={false}
            style={StyleSheet.absoluteFill}
            onPress={() => {
              notePress(false)
              close("outside")
            }}
          />
        </TransitionView>
      )}
      <TransitionView
        testID={testId}
        onLayout={() => setEntered(true)}
        transformDuration={
          (leaving ? recipe.exitDuration : recipe.enterDuration) * 1000
        }
        transformEasing={easeOut}
        style={[
          styles.place,
          {
            // The layer's own width: a window can be wider than it.
            width: tone === "player" ? width : "100%",
            transform: [{ translateX: entered && !leaving ? 0 : width }],
          },
        ]}
      >
        <html.div
          role="dialog"
          aria-label={title}
          style={[drawerFace.panel, drawerFace[tone], fitted.panel]}
        >
          <FocusPanel
            name="drawer"
            keys={KEYS}
            active={!leaving}
            onKey={() => close("Escape")}
            style={[
              styles.body,
              { paddingTop: insets.top, paddingBottom: insets.bottom },
            ]}
          >
            {children}
          </FocusPanel>
        </html.div>
      </TransitionView>
    </View>
  )
}

const KEYS = [{ key: "Escape" }]

const fitted = css.create({ panel: { flexGrow: 1 } })

const styles = StyleSheet.create({
  place: { position: "absolute", top: 0, right: 0, bottom: 0 },
  body: { flex: 1, minHeight: 0 },
})
