import { useState, type ReactNode } from "react"
import { Pressable, ScrollView, StyleSheet, View } from "react-native"
import { css, html } from "react-strict-dom"

import { FocusPanel } from "../focus-panel.native"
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
import { DialogSheet } from "./dialog-sheet"
import type { DialogAction, DialogProps } from "./dialog.types"

export type { DialogProps }

/**
 * React Native: hosts the shared dialog face in the window's overlay layer, centred over the scrim. The initial action
 * has the keyboard as it opens, Tab reaches what the system lets it inside the dialog, Escape closes it (when
 * `dismissible`), Return presses the focused control or else the initial action, and focus goes back to what had it.
 */
export function Dialog({ trigger, ...props }: DialogProps) {
  const [open, setOpen] = useOpenState(props)
  const { useCompact } = useControlsHost()
  const compact = useCompact()
  if (compact && props.compactSheet && !props.bare)
    return (
      <DialogSheet
        {...props}
        trigger={trigger}
        open={open}
        onOpenChange={setOpen}
      />
    )
  return (
    <CenteredDialog
      {...props}
      trigger={trigger}
      open={open}
      onOpenChange={setOpen}
    />
  )
}

function CenteredDialog({
  trigger,
  open,
  onOpenChange: setOpen,
  ...props
}: DialogProps & { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { OverlayPortal } = useControlsHost()
  const presence = usePresence(open)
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
  const { useOverlay, useCloseOnNavigation } = useControlsHost()
  const { log, insets } = useOverlay()
  // A change a key press made shows at once: the press that opened it, then the one that closed it.
  const [keyed, setKeyed] = useState(lastPressWasKey)
  useAfter(leaving, recipe.exitDuration * 1000, onExited)

  function dismiss(how: string) {
    if (leaving || !dismissible) return
    log(`dialog close ${how}`)
    setKeyed(how === "Escape")
    onClose()
  }
  // A dialog its owner keeps open (`dismissible` false) stays across a page change too.
  const closeOnNavigation = useCloseOnNavigation(() => dismiss("navigation"))

  function onKey({ key }: PanelKey, own: boolean) {
    if (key === "Escape") dismiss("Escape")
    else if (own) activate(actions?.[initialAction])
  }

  function activate(action: DialogAction | undefined) {
    if (leaving || action === undefined || action.disabled === true) return
    setKeyed(lastPressWasKey())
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
        style={[
          styles.centre,
          {
            top: insets.top,
            bottom: Math.max(insets.bottom, insets.keyboard),
            left: insets.left,
            right: insets.right,
          },
          bare && styles.fullHeight,
        ]}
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
            active={!leaving}
            style={[styles.focus, bare && styles.reading]}
          >
            {bare ? (
              children
            ) : (
              <ScrollView
                style={styles.scroll}
                keyboardShouldPersistTaps="handled"
              >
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
                      onPress: () => activate(action),
                    }))}
                    autoFocusAction={initialAction}
                    onClose={
                      showCloseButton && dismissible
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
