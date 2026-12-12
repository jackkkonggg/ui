import { useState } from "react"
import { Action, CodeBlock, Text, usePalette } from "@jackkkonggg/vega-native"
import { Clipboard, View } from "react-native"

import { installation } from "./article-source"
import { Glyph } from "./galleries/glyph"

const sample = `import { Button, OverlayHost } from "@jackkkonggg/vega-native"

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
        <Text type="heading">Install the packages</Text>
        <Text>
          In this workspace, add @jackkkonggg/vega-native to your app and
          install the SVG renderer. For an app outside the workspace, pack
          vega-native and vega-tokens and install both local tarballs. Set the
          package manager’s @jackkkonggg/vega-tokens override to the local
          tokens tarball so vega-native resolves that copy.
        </Text>
        <CodeBlock
          language="Terminal · workspace app"
          code={installation.code + "\ncd ios && pod install"}
        />
      </View>
      <View style={{ gap: 8 }}>
        <Text type="heading">Configure the Apple host</Text>
        <Text>
          Add Onest.ttf, IBMPlexMono-500.ttf and IBMPlexMono-600.ttf from the
          native package to Copy Bundle Resources. Register them before mounting
          React.
        </Text>
        <Text>
          On Mac, resolve react-native imports to react-native-macos. A manually
          configured Podfile needs RNSVG and the VegaNative accessibility pod in
          the macOS app target.
        </Text>
      </View>
      <View style={{ gap: 8 }}>
        <Text type="heading">Use a component</Text>
        <Text>
          Mount one OverlayHost at the root of the window so menus and dialogs
          can appear above the page.
        </Text>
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
