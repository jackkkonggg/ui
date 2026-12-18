import { useEffect, useState } from "react"
import {
  Action,
  ChoiceMark,
  ScrollFadeView,
  Text,
  usePalette,
} from "@jackkkonggg/vega-native"
import { radii } from "@jackkkonggg/vega-tokens"
import { Clipboard, View } from "react-native"

import type { HighlightedCode } from "./code-runs"
import { CodeSyntax } from "./code-syntax"
import { Glyph } from "./galleries/glyph"

export function CopyGlyph({
  copied,
  size = 15,
  color,
}: {
  copied: boolean
  size?: number
  color?: string
}) {
  return (
    <View
      accessible={false}
      pointerEvents="none"
      style={{ width: size, height: size }}
    >
      <ChoiceMark selected={!copied} smallScale={0.72}>
        <Glyph name="Copy" size={size} color={color} />
      </ChoiceMark>
      <View style={{ position: "absolute", inset: 0 }}>
        <ChoiceMark selected={copied} smallScale={0.72}>
          <Glyph name="Check" size={size} color={color} />
        </ChoiceMark>
      </View>
    </View>
  )
}
export function useCopy(text?: string) {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const reset = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(reset)
  }, [copied, text])
  function copy(value: string) {
    Clipboard.setString(value)
    setCopied(true)
  }
  return { copied, copy }
}

export function CopyButton({ text, name }: { text: string; name: string }) {
  const p = usePalette()
  const { copied, copy } = useCopy(text)
  return (
    <Action
      testID={"copy-" + name}
      accessibilityLabel={copied ? "Copied " + name : "Copy " + name}
      onPress={() => copy(text)}
      style={{
        width: 28,
        minHeight: 28,
        justifyContent: "center",
        paddingHorizontal: 0,
        paddingVertical: 0,
      }}
    >
      <CopyGlyph copied={copied} color={p["muted-foreground"]} />
    </Action>
  )
}

export function CodeLine({
  snippet,
  name,
}: {
  snippet: HighlightedCode
  name: string
}) {
  const p = usePalette()
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 6,
        padding: 12,
        borderWidth: 1,
        borderColor: p.border,
        backgroundColor: p.card,
        borderRadius: radii.lg,
      }}
    >
      <ScrollFadeView
        fadeStart={false}
        fadeEnd={false}
        horizontal
        style={{ flex: 1 }}
      >
        <Text
          testID={"code-" + name}
          selectable
          type="metadata"
          style={{ fontSize: 13, lineHeight: 21 }}
        >
          <CodeSyntax {...snippet} />
        </Text>
      </ScrollFadeView>
      <CopyButton text={snippet.code} name={name} />
    </View>
  )
}
