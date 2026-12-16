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
  if (Platform.OS === "macos") return { cursor } as ViewStyle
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

export function macFocusOutline(focused: boolean, color: string) {
  if (Platform.OS !== "macos" || !focused) return
  // The web ring uses 50% of the token's opacity, including in dark mode.
  const alpha = parseInt(color.slice(7) || "ff", 16)
  return {
    outlineWidth: 2,
    outlineColor:
      color.slice(0, 7) +
      Math.round(alpha / 2)
        .toString(16)
        .padStart(2, "0"),
  }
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

type KeyboardProps = {
  onKeyDown?: (event: {
    nativeEvent: { key: string; shiftKey?: boolean }
    preventDefault(): void
    stopPropagation(): void
  }) => void
  keyDownEvents?: { key: string; shiftKey?: boolean }[]
}
/**
 * Claims `keys` on macOS. AppKit delivers only the registered combinations, so Tab always registers Shift+Tab too, and
 * `withShift` lists other keys that should also arrive with Shift held, like a slider's arrows.
 */
export function macKeys(
  keys: string[],
  handle: (key: string, shift: boolean) => void,
  { withShift = [] }: { withShift?: readonly string[] } = {}
): KeyboardProps {
  if (Platform.OS !== "macos") return {}
  return {
    keyDownEvents: keys.flatMap((key) =>
      key === "Tab" || withShift.includes(key)
        ? [{ key }, { key, shiftKey: true }]
        : [{ key }]
    ),
    onKeyDown: (event) => {
      const { key, shiftKey } = event.nativeEvent
      if (!keys.includes(key)) return
      event.preventDefault()
      event.stopPropagation()
      handle(key, Boolean(shiftKey))
    },
  }
}
