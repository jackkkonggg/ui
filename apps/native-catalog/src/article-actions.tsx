import { useState } from "react"
import {
  Action,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Text,
  usePalette,
} from "@jackkkonggg/vega-native"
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
      <Dialog>
        <DialogTrigger
          variant="ghost"
          style={{ minHeight: 32, paddingVertical: 2 }}
        >
          Markdown
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Markdown</DialogTitle>
          </DialogHeader>
          <ScrollView nestedScrollEnabled style={{ maxHeight: 350 }}>
            <Text selectable type="metadata">
              {getMarkdown()}
            </Text>
          </ScrollView>
          <DialogFooter showCloseButton />
        </DialogContent>
      </Dialog>
    </View>
  )
}
