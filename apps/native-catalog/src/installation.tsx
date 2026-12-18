import { useState } from "react"
import { Action, CodeBlock, Text, usePalette } from "@jackkkonggg/vega-native"
import { Clipboard, View } from "react-native"

import { Anchor } from "./article-index"
import { installation } from "./article-source"
import { installationSections } from "./catalog-model"
import { Glyph } from "./galleries/glyph"

export const sample = `import { Button, OverlayHost } from "@jackkkonggg/vega-native"

export function App() {
  return (
    <OverlayHost>
      <Button onPress={() => console.log("Saved")}>Save</Button>
    </OverlayHost>
  )
}`

export function Installation({ openButton }: { openButton: () => void }) {
  const p = usePalette(),
    [copied, setCopied] = useState(false)
  return (
    <View style={{ gap: 22 }}>
      <Text style={{ color: p["muted-foreground"] }}>
        Set up Vega in a React Native app for iOS or macOS.
      </Text>
      <View style={{ gap: 8 }}>
        <Anchor name={installationSections[0].title}>
          <Text type="heading" accessibilityRole="header">
            {installationSections[0].title}
          </Text>
        </Anchor>
        <Text>{installationSections[0].body}</Text>
        <CodeBlock
          language="Terminal · workspace app"
          code={installation.code + "\ncd ios && pod install"}
        />
      </View>
      <View style={{ gap: 8 }}>
        <Anchor name={installationSections[1].title}>
          <Text type="heading" accessibilityRole="header">
            {installationSections[1].title}
          </Text>
        </Anchor>
        <Text>{installationSections[1].body}</Text>
      </View>
      <View style={{ gap: 8 }}>
        <Anchor name={installationSections[2].title}>
          <Text type="heading" accessibilityRole="header">
            {installationSections[2].title}
          </Text>
        </Anchor>
        <Text>{installationSections[2].body}</Text>
        <CodeBlock
          language="App.tsx"
          code={sample}
          onCopy={(text) => {
            Clipboard.setString(text)
            setCopied(true)
          }}
        />
        {copied && (
          <Text accessibilityLiveRegion="polite" type="caption">
            Copied to clipboard.
          </Text>
        )}
      </View>
      <Action onPress={openButton} style={{ alignSelf: "flex-start" }}>
        <Text accessible={false}>Open Button</Text>
        <Glyph name="ArrowRight" size={16} />
      </Action>
    </View>
  )
}
