import { useState } from "react"
import { Action, Dialog, Text, usePalette } from "@jackkkonggg/vega-native"
import { Clipboard, ScrollView, View } from "react-native"

import { Glyph } from "./galleries/glyph"

export function ArticleActions({ getMarkdown }: { getMarkdown: () => string }) {
  const p = usePalette()
  const [copied, markCopied] = useState(false)
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
      <Action
        framed
        accessibilityLabel="Copy page as Markdown"
        onPress={() => {
          Clipboard.setString(getMarkdown())
          markCopied(true)
        }}
        style={{
          minHeight: 32,
          paddingVertical: 2,
          gap: 6,
          backgroundColor: p.secondary,
        }}
      >
        <Glyph name={copied ? "Check" : "Copy"} size={14} />
        <Text accessible={false} type="label" style={{ fontSize: 13 }}>
          {copied ? "Copied" : "Copy page"}
        </Text>
      </Action>
      <Dialog
        trigger="Markdown"
        triggerVariant="ghost"
        triggerStyle={{ minHeight: 32, paddingVertical: 2 }}
        title="Markdown"
      >
        {(close) => (
          <>
            <ScrollView nestedScrollEnabled style={{ maxHeight: 350 }}>
              <Text selectable type="metadata">
                {getMarkdown()}
              </Text>
            </ScrollView>
            <Action onPress={close}>Close</Action>
          </>
        )}
      </Dialog>
    </View>
  )
}
