import { colors } from "@jackkkonggg/vega-tokens"
import {
  AccessibilityInfo,
  Platform,
  type View,
  type ViewStyle,
} from "react-native"

export function macCursor(
  cursor: "pointer" | "default" | "text" | "col-resize" | "row-resize"
) {
  // The macOS renderer supports the desktop values beyond core's CursorValue type.
  return Platform.OS === "macos" ? ({ cursor } as ViewStyle) : undefined
}

export const vegaFocusProps =
  Platform.OS === "macos" ? { enableFocusRing: false } : {}

type Palette = (typeof colors)["light"]

export function invalidOutline(palette: Palette) {
  return {
    outlineWidth: 2,
    outlineColor: palette.destructive + (palette === colors.dark ? "66" : "33"),
  }
}

export function invalidBorder(palette: Palette) {
  return palette.destructive + (palette === colors.dark ? "80" : "")
}

export function scaleAlpha(color: string, fraction: number) {
  const alpha = parseInt(color.slice(7) || "ff", 16)
  return (
    color.slice(0, 7) +
    Math.round(alpha * fraction)
      .toString(16)
      .padStart(2, "0")
  )
}

export function macFocusOutline(focused: boolean, color: string) {
  if (Platform.OS !== "macos" || !focused) return
  // The web ring uses 50% of the token's opacity, including in dark mode.
  return { outlineWidth: 2, outlineColor: scaleAlpha(color, 0.5) }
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
