import { useState, type ReactNode } from "react"
import {
  Pressable,
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from "react-native"
import { css, html } from "react-strict-dom"

import { useAfter } from "../framework/use-after"
import { useControlsHost, type PanelKey } from "../host.native"
import { lastPressWasKey, noteKey, notePress } from "../key-press.native"
import type { Origin } from "../placement"
import { popup as recipe } from "../recipes"
import { popupFace, popupPose, type PopupSide } from "./popup-face"

/** Where a popup sits once its size is known, the side it ended on and the point it grows from. */
export type PopupPlace = {
  left: number
  top: number
  side: PopupSide
  origin: Origin
}

/** What a popup kept mounted through its exit is told. */
export type PopupExit = { leaving: boolean; onExited: () => void }

/**
 * The shared popup face in its place. It is measured hidden at the layer's corner, moved to `place`, and enters once it
 * is laid out there, so its motion starts from its own pose.
 */
export function PopupPanel({
  place,
  leaving,
  onExited,
  look,
  onLayout,
  style,
  children,
}: PopupExit & {
  place: PopupPlace | null
  /** `edged` for a menu, `ringed` for a list or a set of details. */
  look: "edged" | "ringed"
  /** The panel's own size, before it is placed. */
  onLayout?: (event: LayoutChangeEvent) => void
  /** Width and limits only. */
  style?: StyleProp<ViewStyle>
  children: ReactNode
}) {
  const [entered, setEntered] = useState(false)
  // A change a key press made shows at once: the press that opened it, then the one that closed it.
  const [change, setChange] = useState(() => ({
    leaving,
    keyed: lastPressWasKey(),
  }))
  if (change.leaving !== leaving)
    setChange({ leaving, keyed: lastPressWasKey() })
  useAfter(leaving, recipe.exitDuration * 1000, onExited)
  return (
    <View
      style={[
        styles.panel,
        place === null
          ? styles.measuring
          : { left: place.left, top: place.top },
        style,
      ]}
      // Until it is placed it stands unseen at the layer's corner, where a click is for what lies behind it.
      pointerEvents={leaving || place === null ? "none" : "box-none"}
      onLayout={(event) => {
        if (place === null) onLayout?.(event)
        else setEntered(true)
      }}
    >
      <html.div
        style={[
          popupFace.surface,
          popupFace[look],
          fitted.panel,
          ...popupPose(
            place !== null && entered && !leaving,
            place?.side ?? "bottom"
          ),
          place !== null &&
            fitted.origin(
              `${wholePixels(place.origin.x)} ${wholePixels(place.origin.y)}`
            ),
          (!entered || change.keyed) && popupFace.instant,
        ]}
      >
        {children}
      </html.div>
    </View>
  )
}

/**
 * The window-wide layer under an open menu or list: a click or a secondary click outside closes it without reaching what
 * is underneath, and the page under it does not scroll, since the app's host drops wheel events over this id.
 */
function ModalBackdrop({ onDismiss }: { onDismiss: () => void }) {
  const { InputArea } = useControlsHost()
  const dismiss = () => {
    notePress(false)
    onDismiss()
  }
  return (
    <InputArea
      testID="vega-overlay-backdrop"
      collapsable={false}
      style={StyleSheet.absoluteFill}
      onSecondary={dismiss}
    >
      <Pressable
        accessible={false}
        style={StyleSheet.absoluteFill}
        onPress={dismiss}
      />
    </InputArea>
  )
}

/** Letters and digits a list's type-ahead takes, with or without Shift, never with ⌘, ⌃ or ⌥. */
const TYPED: readonly PanelKey[] = [
  ..."abcdefghijklmnopqrstuvwxyz0123456789",
].flatMap((key) => [
  { key, metaKey: false, ctrlKey: false, altKey: false },
  { key: key.toUpperCase(), metaKey: false, ctrlKey: false, altKey: false },
])

/** The keys an open menu or list handles itself. */
const LIST_KEYS: readonly PanelKey[] = [
  { key: "ArrowDown" },
  { key: "ArrowUp" },
  { key: "ArrowLeft" },
  { key: "ArrowRight" },
  { key: "Home" },
  { key: "End" },
  { key: "Enter" },
  { key: " ", metaKey: false },
  { key: "Escape" },
  { key: "Tab" },
  ...TYPED,
]

/**
 * The keyboard an open list holds: `attach` (the panel's ref) takes it, `release` gives it back at once, before what the
 * chosen row opens asks for it, and `take` claims it again if the list reopens during its exit.
 */
export function createListClaim(claimFocus: (panel: View) => () => void) {
  let panel: View | null = null
  let restore: (() => void) | undefined
  const take = () => {
    if (!restore && panel !== null) restore = claimFocus(panel)
  }
  const release = () => {
    restore?.()
    restore = undefined
  }
  return {
    attach: (node: View | null) => {
      if (node === null) return undefined
      panel = node
      take()
      return () => {
        panel = null
        release()
      }
    },
    take,
    release,
  }
}

/** An open menu's or list's panel over the modal backdrop. It holds the keyboard (`claim`) and hands its keys to `onKey`. */
export function ListPanel({
  claim,
  onDismiss,
  onKey,
  children,
  ...panel
}: Parameters<typeof PopupPanel>[0] & {
  claim: ReturnType<typeof createListClaim>
  onDismiss: () => void
  onKey: (key: PanelKey) => void
}) {
  const { InputArea } = useControlsHost()
  return (
    <>
      <ModalBackdrop onDismiss={onDismiss} />
      <OnCommit
        key={panel.leaving ? "out" : "in"}
        run={panel.leaving ? claim.release : claim.take}
      />
      <PopupPanel {...panel}>
        <InputArea
          ref={claim.attach}
          collapsable={false}
          receiveFocus
          captureKeys={LIST_KEYS}
          onCommand={(key) => {
            noteKey()
            onKey(key)
          }}
          style={styles.list}
        >
          {children}
        </InputArea>
      </PopupPanel>
    </>
  )
}

/** Runs `run` once, as it is committed. A new `key` mounts it again. */
function OnCommit({ run }: { run: () => void }) {
  const [attach] = useState(() => (node: View | null) => {
    if (node !== null) run()
  })
  return <View style={styles.hidden} ref={attach} />
}

/** React Native reads a transform origin's digits alone: it takes `46.5px` for `5px`, and `-8px` for `8px`. */
const wholePixels = (length: number) => `${Math.max(0, Math.round(length))}px`

const fitted = css.create({
  panel: { flexShrink: 1, minHeight: 0 },
  origin: (transformOrigin: string) => ({ transformOrigin }),
})

const styles = StyleSheet.create({
  panel: { position: "absolute" },
  measuring: { left: 0, top: 0 },
  list: { flexShrink: 1, minHeight: 0 },
  hidden: { display: "none" },
})
