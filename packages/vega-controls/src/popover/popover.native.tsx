import { useRef, useState, type RefObject } from "react"
import { Pressable, StyleSheet, View } from "react-native"

import { FocusPanel } from "../focus-panel.native"
import { useControlsHost } from "../host.native"
import { notePress } from "../key-press.native"
import { measureInLayer } from "../measure.native"
import { useOpenState } from "../open-state"
import { placeAnchored, type Size } from "../placement"
import {
  PopupPanel,
  type PopupExit,
  type PopupPlace,
} from "../popup/popup.native"
import { usePresence } from "../presence"
import { popup, popover as recipe } from "../recipes"
import { Sheet } from "../sheet/sheet.native"
import type { PopoverProps } from "./popover.types"

export type { PopoverProps }

/**
 * React Native: the shared popup face in the window's overlay layer. It has the keyboard while it is open, Escape or a
 * click outside closes it, and the click goes on to what is under it. A narrow window shows it as a sheet.
 */
export function Popover({ children, ...props }: PopoverProps) {
  const { label, trigger } = props
  const { useCompact, OverlayPortal } = useControlsHost()
  const [open, setOpen] = useOpenState(props)
  const compact = useCompact()
  const presence = usePresence(open && !compact)
  const anchor = useRef<View>(null)
  // The click that closed the panel comes again for the page; its own trigger must not open it again.
  const [outside] = useState(createOutsideClick)
  return (
    <View ref={anchor} collapsable={false} style={styles.slot}>
      {trigger({
        open,
        onPress: () => {
          if (open || !outside.isSame()) setOpen(!open)
        },
      })}
      {compact ? (
        <Sheet title={label} open={open} onOpenChange={setOpen}>
          {children}
        </Sheet>
      ) : (
        presence.mounted && (
          <OverlayPortal>
            <PopoverLayer
              {...props}
              anchor={anchor}
              leaving={presence.leaving}
              onExited={presence.exited}
              onPressOutside={outside.note}
              onClose={() => setOpen(false)}
            >
              {children}
            </PopoverLayer>
          </OverlayPortal>
        )
      )}
    </View>
  )
}

/** Whether a press is the click that just closed the panel, repeated once the backdrop lets the pointer through. */
function createOutsideClick() {
  let at = Number.NEGATIVE_INFINITY
  return {
    note: () => {
      at = Date.now()
    },
    isSame: () => Date.now() - at < 400,
  }
}

function PopoverLayer({
  label,
  anchor,
  side = "bottom",
  align = "start",
  sideOffset = recipe.offset,
  width,
  leaving,
  onExited,
  onPressOutside,
  onClose,
  children,
}: Omit<PopoverProps, "trigger"> &
  PopupExit & {
    anchor: RefObject<View | null>
    onPressOutside: () => void
    onClose: () => void
  }) {
  const { useOverlay, useCloseOnNavigation } = useControlsHost()
  const { frame, area, log } = useOverlay()
  const [place, setPlace] = useState<PopupPlace | null>(null)
  // A set width narrows only to the window, so the panel waits for the window's.
  const [room, setRoom] = useState<number | null>(null)

  async function placePanel(panel: Size) {
    const measured = await measureInLayer(
      anchor.current,
      frame.current,
      area.current ?? frame.current
    )
    if (measured === null) return
    const placed = placeAnchored({
      ...measured,
      panel,
      side,
      align,
      gap: sideOffset,
      margin: popup.margin,
    })
    setPlace(placed)
    log(`popover ${label} placed ${placed.side}`)
  }

  function close(how: string) {
    if (leaving) return
    log(`popover ${label} close ${how}`)
    onClose()
  }
  const closeOnNavigation = useCloseOnNavigation(() => close("navigation"))

  return (
    <View
      ref={closeOnNavigation}
      style={StyleSheet.absoluteFill}
      pointerEvents={leaving ? "none" : "auto"}
      onLayout={(event) =>
        setRoom(event.nativeEvent.layout.width - 2 * popup.margin)
      }
    >
      <Pressable
        // The app's host repeats a click on this id for the page once the panel is closing.
        testID="vega-overlay-backdrop-passing"
        accessible={false}
        style={StyleSheet.absoluteFill}
        onPress={() => {
          notePress(false)
          onPressOutside()
          close("outside")
        }}
      />
      {room !== null && (
        <PopupPanel
          look="ringed"
          place={place}
          leaving={leaving}
          onExited={onExited}
          onLayout={(event) => void placePanel(event.nativeEvent.layout)}
          style={{
            width,
            maxWidth: width === undefined ? popup.maxWidth : room,
          }}
        >
          <FocusPanel
            name={`popover ${label}`}
            keys={KEYS}
            active={!leaving}
            onKey={() => close("Escape")}
          >
            {children}
          </FocusPanel>
        </PopupPanel>
      )}
    </View>
  )
}

const KEYS = [{ key: "Escape" }]

const styles = StyleSheet.create({ slot: { alignSelf: "flex-start" } })
