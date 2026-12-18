import { useState, useEffect, useRef } from "react"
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

import { CopyGlyph } from "./article-code"

export function ArticleActions({ getMarkdown }: { getMarkdown: () => string }) {
  const p = usePalette()
  const [copied, markCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
      <Action
        testID="copy-page"
        restingBackgroundColor={p.secondary}
        highlightDuration={150}
        framed
        accessibilityLabel="Copy page as Markdown"
        onPress={() => {
          Clipboard.setString(getMarkdown())
          markCopied(true)
          clearTimeout(timer.current)
          timer.current = setTimeout(() => markCopied(false), 2000)
        }}
        style={{
          minHeight: 32,
          paddingVertical: 2,
          gap: 6,
        }}
      >
        <CopyGlyph copied={copied} size={14} />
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
