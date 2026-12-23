import {
  createContext,
  use,
  type ComponentType,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react"
import type { StyleProp, View, ViewProps, ViewStyle } from "react-native"

export type PanelKey = Readonly<{ key: string; shiftKey?: boolean }>

/** React Native: what the app around the controls supplies. It owns its windows, their input and their pages. */
export type ControlsHost = {
  /** The glyph of a dialog's corner close button, from the app's own icon set. */
  closeIcon: ReactNode
  /** Fingers rather than a pointer: a button then takes its largest size. */
  useTouch: () => boolean
  /** Opens `href` on a press; `onIntent` readies it as the pointer or focus arrives. */
  useLink: (
    href: string,
    onNavigate?: () => void
  ) => { onPress: () => void; onIntent: () => void }
  /** Dissolves a control's placeholder into the control as `pending` ends. */
  Pending: ComponentType<{ pending: boolean; children: ReactNode }>
  /** A view that says when the pointer enters and leaves it. */
  PointerArea: ComponentType<
    ViewProps & {
      ref?: Ref<View>
      onEnter: () => void
      onLeave: () => void
    }
  >
  /** An overlay's panel: it takes the keyboard while it is up, hands over its keys, and gives focus back. */
  FocusPanel: ComponentType<{
    name: string
    onKey: (key: PanelKey) => void
    style: StyleProp<ViewStyle>
    children: ReactNode
  }>
  /** Draws its children in the window's overlay layer. */
  OverlayPortal: ComponentType<{ children: ReactNode }>
  /** The overlay layer's view, which anchored overlays measure against, and its event log. */
  useOverlay: () => {
    frame: RefObject<View | null>
    log: (event: string) => void
  }
  /** A ref for an overlay's root: runs `close` when the page that opened it goes. */
  useCloseOnNavigation: (
    close: () => void
  ) => (node: View | null) => (() => void) | undefined
}

export const ControlsHostContext = createContext<ControlsHost | undefined>(
  undefined
)

export function useControlsHost() {
  const host = use(ControlsHostContext)
  if (!host)
    throw new Error("Vega controls need a ControlsHostContext around the app.")
  return host
}
