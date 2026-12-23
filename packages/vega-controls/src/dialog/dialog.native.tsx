import { useState, type ReactNode } from "react"
import { Pressable, ScrollView, StyleSheet, View } from "react-native"
import { css, html } from "react-strict-dom"

import { useAfter } from "../framework/use-after"
import { useControlsHost, type PanelKey } from "../host.native"
import { lastPressWasKey } from "../key-press.native"
import { layers } from "../layers"
import { useOpenState } from "../open-state"
import { usePresence } from "../presence"
import { dialog as recipe } from "../recipes"
import {
  DialogBody,
  DialogDescriptionFace,
  dialogFace,
  DialogTitleFace,
} from "./dialog-face"
import type { DialogAction, DialogProps } from "./dialog.types"

export type { DialogProps }

/**
 * React Native: hosts the shared dialog face in the window's overlay layer, centred over the scrim. The panel takes
 * keyboard focus: Escape closes it (when `dismissible`), Tab, Shift-Tab and the arrow keys move the focus ring between
 * the footer's buttons, Return presses the focused one, and focus goes back to what had it.
 */
export function Dialog({ trigger, ...props }: DialogProps) {
  const [open, setOpen] = useOpenState(props)
  const presence = usePresence(open)
  const { OverlayPortal } = useControlsHost()
  return (
    <>
      {trigger?.({ open, onPress: () => setOpen(true) })}
      {presence.mounted && (
        <OverlayPortal>
          <DialogLayer
            {...props}
            leaving={presence.leaving}
            onExited={() => {
              presence.exited()
              props.onExited?.()
            }}
            onClose={() => setOpen(false)}
          />
        </OverlayPortal>
      )}
    </>
  )
}

function DialogLayer({
  title,
  description,
  actions,
  initialAction = 0,
  dismissible = true,
  showCloseButton = true,
  width = recipe.width,
  bare = false,
  leaving,
  onExited,
  onClose,
  children,
}: Omit<DialogProps, "trigger"> & {
  leaving: boolean
  onExited: () => void
  onClose: () => void
  children?: ReactNode
}) {
  const { useOverlay, useCloseOnNavigation, FocusPanel } = useControlsHost()
  const { log } = useOverlay()
  const [focused, setFocused] = useState(initialAction)
  // As `:focus-visible`: the ring shows for a dialog the keyboard opened, or once the keyboard moves in it.
  const [ring, setRing] = useState(lastPressWasKey)
  // A change a key press made shows at once: the press that opened it, then the last one here. The panel's keys never
  // reach the controls' own record of the keyboard, so the panel keeps this one.
  const [keyed, setKeyed] = useState(ring)
  useAfter(leaving, recipe.exitDuration * 1000, onExited)

  function dismiss(how: string) {
    if (leaving || !dismissible) return
    log(`dialog close ${how}`)
    setKeyed(how === "Escape")
    onClose()
  }
  // A dialog its owner keeps open (`dismissible` false) stays across a page change too.
  const closeOnNavigation = useCloseOnNavigation(() => dismiss("navigation"))

  function onKey({ key, shiftKey }: PanelKey) {
    if (leaving) return
    if (key === "Escape") return dismiss("Escape")
    if (key === "Enter") return activate(actions?.[focused], true)
    const count = actions?.length ?? 0
    const step =
      key === "Tab"
        ? shiftKey === true
          ? -1
          : 1
        : key === "ArrowLeft"
          ? -1
          : key === "ArrowRight"
            ? 1
            : 0
    if (count > 0 && step !== 0) {
      setRing(true)
      setFocused((focused + step + count) % count)
    }
  }

  function activate(action: DialogAction | undefined, byKey: boolean) {
    if (action === undefined || action.disabled === true) return
    setKeyed(byKey)
    log(`dialog press ${action.label}`)
    action.onPress()
  }

  return (
    <View
      ref={closeOnNavigation}
      style={StyleSheet.absoluteFill}
      pointerEvents={leaving ? "none" : "auto"}
    >
      <html.div
        style={[
          layers.fill,
          dialogFace.scrim,
          dialogFace.scrimMotion,
          leaving ? dialogFace.scrimHidden : dialogFace.scrimShown,
          keyed && dialogFace.instant,
        ]}
      >
        <Pressable
          accessible={false}
          style={StyleSheet.absoluteFill}
          onPress={() => dismiss("outside")}
        />
      </html.div>
      <View
        style={[styles.centre, bare && styles.fullHeight]}
        pointerEvents="box-none"
      >
        <html.div
          style={[
            layers.column,
            dialogFace.panel,
            dialogFace.panelMotion,
            leaving ? dialogFace.panelHidden : dialogFace.panelShown,
            keyed && dialogFace.instant,
            placement.panel(width),
            bare && placement.reading(`${readingHeightFraction * 100}%`),
          ]}
        >
          <FocusPanel
            name="dialog"
            onKey={onKey}
            style={[styles.focus, bare && styles.reading]}
          >
            {bare ? (
              children
            ) : (
              <ScrollView style={styles.scroll}>
                <html.div style={[layers.column, dialogFace.body]}>
                  <DialogBody
                    heading={
                      <>
                        <DialogTitleFace>{title}</DialogTitleFace>
                        {description !== undefined && (
                          <DialogDescriptionFace>
                            {description}
                          </DialogDescriptionFace>
                        )}
                      </>
                    }
                    actions={actions?.map((action) => ({
                      ...action,
                      onPress: () => activate(action, false),
                    }))}
                    focusedAction={ring ? focused : null}
                    onClose={
                      showCloseButton
                        ? () => dismiss("close button")
                        : undefined
                    }
                  >
                    {children}
                  </DialogBody>
                </html.div>
              </ScrollView>
            )}
          </FocusPanel>
        </html.div>
      </View>
    </View>
  )
}

const placement = css.create({
  // Never taller than the window: what does not fit scrolls.
  panel: (width: number) => ({
    position: "relative",
    width: "100%",
    maxWidth: width,
    maxHeight: "100%",
  }),
  // A share of the whole window, so its layer keeps no margin above and below.
  reading: (maxHeight: string) => ({ maxHeight }),
})

const { readingHeightFraction, readingMaxHeight } = recipe

const styles = StyleSheet.create({
  centre: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: recipe.margin,
    paddingVertical: recipe.margin,
  },
  fullHeight: { paddingVertical: 0 },
  focus: { flexShrink: 1, minHeight: 0 },
  reading: { maxHeight: readingMaxHeight },
  scroll: { flexGrow: 0, flexShrink: 1 },
})
