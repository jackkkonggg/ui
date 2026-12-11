import React from "react"
import { View, type ViewProps } from "react-native"

export function OverlayBackground({
  covered,
  blurred: _blurred,
  blurRadius: _blurRadius,
  trapFocus: _trapFocus,
  onRequestDismiss: _onRequestDismiss,
  ...props
}: ViewProps & {
  covered: boolean
  blurred?: boolean
  blurRadius?: number
  trapFocus?: boolean
  onRequestDismiss?: () => void
}) {
  return (
    <View
      {...props}
      accessibilityElementsHidden={covered}
      importantForAccessibility={covered ? "no-hide-descendants" : "auto"}
    />
  )
}
