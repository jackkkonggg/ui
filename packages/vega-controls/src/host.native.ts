import {
  createContext,
  use,
  type ComponentType,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react"
import type { View, ViewProps } from "react-native"

import type { ControlIcons } from "./icon-context"
import type { OverlayInsets } from "./overlay.types"

export type PanelKey = Readonly<{
  key: string
  shiftKey?: boolean
  altKey?: boolean
  ctrlKey?: boolean
  metaKey?: boolean
}>

export type InputAreaProps = ViewProps & {
  ref?: Ref<View>
  onEnter?: () => void
  onLeave?: () => void
  /** A click of the secondary button. */
  onSecondary?: () => void
  /** Whether the view itself can have the keyboard. */
  receiveFocus?: boolean
  /** Keys that end here, whichever control inside has the keyboard. */
  captureKeys?: readonly PanelKey[]
  /** A key pressed here or in a control inside. `own`: the view itself had the keyboard. */
  onCommand?: (key: PanelKey, own: boolean) => void
}

/** React Native: what the app around the controls supplies. It owns its windows, their input and their pages. */
export type ControlsHost = {
  /** Glyphs from the app's own icon set, which take their size and colour from `IconContext`. */
  icons: ControlIcons
  /** Fingers rather than a pointer: a button then takes its largest size. */
  useTouch: () => boolean
  /** Opens `href` on a press; `onIntent` readies it as the pointer or focus arrives. */
  useLink: (
    href: string,
    onNavigate?: () => void
  ) => { onPress: () => void; onIntent: () => void }
  /** Dissolves a control's placeholder into the control as `pending` ends. */
  Pending: ComponentType<{ pending: boolean; children: ReactNode }>
  /** A window as narrow as a phone's: menus and lists then open in a sheet. */
  useCompact: () => boolean
  /** Opens an address through the app's router. */
  useNavigate: () => (href: string) => void
  /** A view that hears the pointer and the keyboard. A touch host draws a plain view. */
  InputArea: ComponentType<InputAreaProps>
  /** Draws its children in the window's overlay layer. */
  /** `closeSheet`: the system's Back closes this sheet before it leaves the page. */
  OverlayPortal: ComponentType<{
    children: ReactNode
    closeSheet?: () => void
  }>
  /**
   * The overlay layer's view, which anchored overlays measure against, the part of it a page's popups stay inside, and
   * its event log.
   */
  useOverlay: () => {
    frame: RefObject<View | null>
    area: RefObject<View | null>
    /** What covers the window's edges. */
    insets: OverlayInsets
    log: (event: string) => void
    /**
     * Gives the keyboard to `initial`, a control in `panel`, or to the panel itself, and keeps it inside the panel until
     * the returned function gives it back to what had it.
     */
    claimFocus: (panel: View, initial?: View | null) => () => void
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
