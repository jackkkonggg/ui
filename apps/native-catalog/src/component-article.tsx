import React, { useState } from "react"
import { Action, Text, usePalette } from "@jackkkonggg/vega-native"
import { radii } from "@jackkkonggg/vega-tokens"
import { useWindowDimensions, View } from "react-native"

import { CodeLine } from "./article-code"
import { previewLayout } from "./article-layout"
import { ArticleNote } from "./article-notes"
import { componentArticle, installCommand } from "./article-source"
import { library, type Page } from "./catalog-model"
import { componentDemos } from "./component-demos"
import exampleSections from "./demos/example-sections.json"
import { NativeExamples } from "./demos/native-examples"
import { NavigationMenuDemo } from "./demos/navigation-menu"
import { TabsExamples } from "./demos/tab-examples"
import { Glyph } from "./galleries/glyph"
import { SelectDemo, SelectExamples } from "./pilot-pages"
import { SourcePanel } from "./source-panel"

const previewWidths: Record<string, number> = {
  accordion: 384,
  alert: 448,
  "aspect-ratio": 384,
  attachment: 384,
  bubble: 384,
  calendar: 277,
  card: 384,
  carousel: 416,
  checkbox: 384,
  "code-block": 512,
  collapsible: 350,
  combobox: 203,
  command: 384,
  "context-menu": 320,
  "date-picker": 212,
  direction: 384,
  field: 448,
  form: 448,
  input: 320,
  "input-group": 320,
  item: 448,
  marker: 384,
  message: 384,
  "message-scroller": 384,
  progress: 335,
  questionnaire: 448,
  resizable: 384,
  "scroll-area": 192,
  select: 192,
  separator: 320,
  slider: 335,
  tabs: 400,
  textarea: 320,
}
const intrinsic = new Set([
  "alert-dialog",
  "avatar",
  "badge",
  "breadcrumb",
  "button",
  "button-group",
  "dialog",
  "drawer",
  "dropdown-menu",
  "hover-card",
  "input-otp",
  "kbd",
  "label",
  "menubar",
  "navigation-menu",
  "pagination",
  "popover",
  "radio-group",
  "sheet",
  "skeleton",
  "sonner",
  "spinner",
  "switch",
  "toast",
  "toggle",
  "toggle-group",
  "tooltip",
])

function ArticleHeading({ children }: { children: string }) {
  return (
    <Text
      type="heading"
      accessibilityRole="header"
      style={{ fontSize: 19, lineHeight: 26, fontWeight: "600" }}
    >
      {children}
    </Text>
  )
}
export function ComponentArticle({
  slug,
  open,
}: {
  slug: string
  open: (page: Page) => void
}) {
  const { width } = useWindowDimensions()
  const [method, setMethod] = useState<"Command" | "Manual">("Command")
  const p = usePalette()
  const { files, hideCode, usage } = componentArticle(slug)
  const Demo = slug === "select" ? SelectDemo : componentDemos[slug]
  return (
    <View style={{ gap: 32 }}>
      <ArticleNote slug={slug} position="before" open={open} />
      <View
        style={{
          borderRadius: radii.lg,
          borderWidth: 1,
          borderColor: p.border,
          overflow: "hidden",
        }}
      >
        <View
          testID="component-preview"
          style={[{ alignItems: "center" }, previewLayout(slug, width)]}
        >
          <View
            style={{
              width: "100%",
              maxWidth: previewWidths[slug],
              gap: 8,
              alignItems: intrinsic.has(slug) ? "center" : "stretch",
            }}
          >
            {slug === "navigation-menu" ? (
              <NavigationMenuDemo open={open} />
            ) : (
              <Demo />
            )}
          </View>
        </View>
        {!hideCode && <SourcePanel key={slug} files={files} />}
      </View>
      <ArticleNote slug={slug} position="after" open={open} />
      <View style={{ gap: 12 }}>
        <ArticleHeading>Installation</ArticleHeading>
        <View style={{ flexDirection: "row", gap: 16 }}>
          {(["Command", "Manual"] as const).map((item) => (
            <Action
              key={item}
              accessibilityRole="tab"
              accessibilityState={{ selected: method === item }}
              onPress={() => setMethod(item)}
              style={{
                paddingHorizontal: 0,
                paddingVertical: 4,
                minHeight: 36,
                borderWidth: 0,
                borderBottomWidth: 2,
                borderRadius: 0,
                borderColor: method === item ? p.foreground : "transparent",
              }}
            >
              <Text
                accessible={false}
                type="label"
                style={{
                  color: method === item ? p.foreground : p["muted-foreground"],
                }}
              >
                {item}
              </Text>
            </Action>
          ))}
        </View>
        {method === "Command" ? (
          <CodeLine text={installCommand} name="installation" />
        ) : (
          <>
            <Text type="body-sm">
              Install the native package and SVG renderer, register the Vega
              fonts, and mount OverlayHost at your app’s root.
            </Text>
            <Action
              onPress={() => open(library.Foundations[0])}
              style={{ alignSelf: "flex-start", paddingHorizontal: 0 }}
            >
              <Text
                accessible={false}
                type="body-sm"
                style={{ textDecorationLine: "underline" }}
              >
                Native installation guide
              </Text>
              <Glyph name="ArrowRight" size={14} />
            </Action>
          </>
        )}
      </View>
      <View style={{ gap: 12 }}>
        <ArticleHeading>Usage</ArticleHeading>
        <CodeLine text={usage} name="usage" />
      </View>
      {slug === "tabs" && (
        <View style={{ gap: 16 }}>
          <ArticleHeading>Examples</ArticleHeading>
          <TabsExamples />
        </View>
      )}
      {slug === "select" && (
        <View style={{ gap: 16 }}>
          <ArticleHeading>Language selection</ArticleHeading>
          <View
            style={{
              borderWidth: 1,
              borderColor: p.border,
              borderRadius: radii.lg,
              padding: 24,
              alignItems: "center",
            }}
          >
            <SelectExamples />
          </View>
        </View>
      )}
      {Object.hasOwn(exampleSections, slug) && (
        <View style={{ gap: 16 }}>
          {slug !== "chart" && <ArticleHeading>Examples</ArticleHeading>}
          <NativeExamples slug={slug} open={open} />
        </View>
      )}
    </View>
  )
}
