import React from "react"
import { View, type ViewProps } from "react-native"

export function OverlayBackground({
  covered,
  trapFocus: _trapFocus,
  onRequestDismiss: _onRequestDismiss,
  ...props
}: ViewProps & {
  covered: boolean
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
