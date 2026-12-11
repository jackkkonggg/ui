import React from "react"
import { Button, Overlay, Text, usePalette } from "@jackkkonggg/vega-native"
import { View } from "react-native"

export const researchAttachmentLink =
  "vega-design://docs/components/attachment#attachment-research-summary"

export function ResearchSummaryPreview({
  returnFocus,
  onDismiss,
}: {
  returnFocus: React.RefObject<View | null>
  onDismiss: () => void
}) {
  const p = usePalette()
  return (
    <Overlay
      placement="dialog"
      preferredWidth={448}
      returnFocus={returnFocus}
      trapFocus
      onDismiss={onDismiss}
    >
      <View style={{ padding: 24, gap: 12 }}>
        <Text type="heading">research-summary.pdf</Text>
        <Text type="body-sm" style={{ color: p["muted-foreground"] }}>
          The attachment trigger fills the card and opens the dialog, while the
          actions stay independently clickable above it.
        </Text>
        <Button variant="outline" onPress={onDismiss}>
          Close
        </Button>
      </View>
    </Overlay>
  )
}
