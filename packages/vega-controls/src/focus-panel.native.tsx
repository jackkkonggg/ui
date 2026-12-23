import { createContext, use, useRef, useState, type ReactNode } from "react"
import type {
  LayoutChangeEvent,
  StyleProp,
  View,
  ViewStyle,
} from "react-native"

import { useHeld } from "./framework/use-held"
import { useControlsHost, type PanelKey } from "./host.native"
import { noteKey } from "./key-press.native"

const PANEL_KEYS: readonly PanelKey[] = [{ key: "Escape" }, { key: "Enter" }]

const MODIFIERS = ["shiftKey", "altKey", "ctrlKey", "metaKey"] as const

/** As the platform matches `captureKeys`: a modifier `wanted` leaves out may be held or not. */
function takes(wanted: PanelKey, pressed: PanelKey) {
  return (
    wanted.key === pressed.key &&
    MODIFIERS.every(
      (name) =>
        wanted[name] === undefined || wanted[name] === (pressed[name] ?? false)
    )
  )
}

type Register = (node: View) => () => void
const InitialFocusContext = createContext<Register | null>(null)

/** For a control with `autoFocus`: names it to the panel it opens in, which gives it the keyboard. Null outside one. */
export function useInitialFocus() {
  return use(InitialFocusContext)
}

/**
 * An overlay's panel. The keyboard goes to its `autoFocus` control as it opens, or to the panel itself, stays inside and
 * goes back afterwards. The system decides what Tab reaches; the panel hears only `keys`, from any control inside it.
 */
export function FocusPanel({
  name,
  keys = PANEL_KEYS,
  onKey,
  onLayout,
  active = true,
  style,
  children,
}: {
  /** Names the panel in the overlay log. */
  name: string
  keys?: readonly PanelKey[]
  /** `own`: the panel itself had the keyboard, so no control in it acted on the key. */
  onKey: (key: PanelKey, own: boolean) => void
  onLayout?: (event: LayoutChangeEvent) => void
  /** False gives the keyboard back, before the panel has finished leaving. */
  active?: boolean
  style?: StyleProp<ViewStyle>
  children: ReactNode
}) {
  const { InputArea, useOverlay } = useControlsHost()
  const { log, claimFocus } = useOverlay()
  const panel = useRef<View>(null)
  const initial = useRef<View>(null)
  const [register] = useState<Register>(() => (node: View) => {
    initial.current = node
    return () => {
      if (initial.current === node) initial.current = null
    }
  })
  useHeld(active || null, () =>
    panel.current ? claimFocus(panel.current, initial.current) : undefined
  )
  return (
    <InitialFocusContext value={register}>
      <InputArea
        ref={panel}
        // A view React Native flattens away has no native view to give the keyboard to.
        collapsable={false}
        receiveFocus
        captureKeys={keys}
        onCommand={(key, own) => {
          noteKey()
          if (!keys.some((wanted) => takes(wanted, key))) return
          log(`${name} key ${key.shiftKey === true ? "Shift+" : ""}${key.key}`)
          onKey(key, own)
        }}
        onLayout={onLayout}
        style={style}
      >
        {children}
      </InputArea>
    </InitialFocusContext>
  )
}
