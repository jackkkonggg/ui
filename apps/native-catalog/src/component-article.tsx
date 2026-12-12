import React, { useState } from "react"
import { Action, Text, usePalette } from "@jackkkonggg/vega-native"
import { radii } from "@jackkkonggg/vega-tokens"
import { useWindowDimensions, View } from "react-native"

import { CodeLine } from "./article-code"
import { previewContent, previewLayout } from "./article-layout"
import { ArticleNote } from "./article-notes"
import { componentArticle, installation } from "./article-source"
import { library, type Page } from "./catalog-model"
import { componentDemos } from "./component-demos"
import { LanguagePicker } from "./demos/display"
import exampleSections from "./demos/example-sections.json"
import { NativeExamples } from "./demos/native-examples"
import { TabsExamples } from "./demos/tab-examples"
import { Glyph } from "./galleries/glyph"
import { SelectExamples } from "./pilot-pages"
import { SourcePanel } from "./source-panel"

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
  const [language, choose] = useState<"ar" | "en" | "he">("ar")
  const [method, setMethod] = useState<"Command" | "Manual">("Command")
  const p = usePalette()
  const article = componentArticle(slug)
  const { files, hideCode, usage } = article
  const Demo = componentDemos[slug]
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
        {slug === "direction" && (
          <LanguagePicker language={language} choose={choose} />
        )}
        <View
          testID="component-preview"
          style={[{ alignItems: "center" }, previewLayout(article, width)]}
        >
          <View style={previewContent(slug, width)}>
            <Demo
              open={open}
              language={slug === "direction" ? language : undefined}
            />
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
          <CodeLine snippet={installation} name="installation" />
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
        <CodeLine snippet={usage} name="usage" />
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
