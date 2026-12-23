import {
  AccessibilityInfo,
  Platform,
  type View,
  type ViewStyle,
} from "react-native"

import { palette } from "./foundations"

export function macCursor(cursor: "pointer" | "default") {
  // The macOS renderer supports the desktop values beyond core's CursorValue type.
  return Platform.OS === "macos" ? ({ cursor } as ViewStyle) : undefined
}

export const vegaFocusProps =
  Platform.OS === "macos" ? { enableFocusRing: false } : {}

// The web ring uses 50% of the token's opacity.
const ring =
  palette.ring.slice(0, 7) +
  Math.round(parseInt(palette.ring.slice(7), 16) / 2)
    .toString(16)
    .padStart(2, "0")

export function macFocusOutline(focused: boolean) {
  if (Platform.OS !== "macos" || !focused) return
  return { outlineWidth: 2, outlineColor: ring }
}

// macOS Fabric dispatches its AppKit tracking events to the mouse handlers.
export function hoverEvents(enter?: () => void, leave?: () => void) {
  return Platform.OS === "macos"
    ? { onMouseEnter: enter, onMouseLeave: leave }
    : { onPointerEnter: enter, onPointerLeave: leave }
}

export function focusControl(view: View | null) {
  if (!view) return
  if (Platform.OS === "macos") view.focus()
  AccessibilityInfo.sendAccessibilityEvent(view, "focus")
}
