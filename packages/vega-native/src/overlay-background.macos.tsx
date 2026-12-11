import { requireNativeComponent, type ViewProps } from "react-native"

// react-native-macos Fabric omits accessibilityElementsHidden on AppKit.
export const OverlayBackground = requireNativeComponent<
  ViewProps & {
    covered: boolean
    blurred?: boolean
    blurRadius?: number
    trapFocus?: boolean
    onRequestDismiss?: () => void
  }
>("VegaAccessibilityBoundary")
