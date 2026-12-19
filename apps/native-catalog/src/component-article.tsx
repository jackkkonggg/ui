import React, { useState } from "react"
import {
  Action,
  Text,
  useControlRadii,
  usePalette,
} from "@jackkkonggg/vega-native"
import { Platform, useWindowDimensions, View } from "react-native"

import { CodeLine } from "./article-code"
import { Anchor } from "./article-index"
import { previewContent, previewLayout } from "./article-layout"
import { ArticleNote } from "./article-notes"
import { componentArticle, installation } from "./article-source"
import { formSections, library, type Page } from "./catalog-model"
import { componentDemos } from "./component-demos"
import { LanguagePicker } from "./demos/display"
import { NativeExamples } from "./demos/native-examples"
import { TabsExamples } from "./demos/tab-examples"
import { Glyph } from "./galleries/glyph"
import { SelectExamples } from "./pilot-pages"
import { examplesFor, referenceFor } from "./reference-model"
import { ReferenceSections } from "./reference-sections"
import { ManualInstall, RegistryCommand } from "./registry-command"
import { SourcePanel } from "./source-panel"

function ArticleHeading({ children }: { children: string }) {
  return (
    <Anchor name={children}>
      <Text
        type="heading"
        accessibilityRole="header"
        style={{ fontSize: 19, lineHeight: 26, fontWeight: "600" }}
      >
        {children}
      </Text>
    </Anchor>
  )
}
export function ComponentArticle({
  slug,
  guide = false,
  open,
}: {
  guide?: boolean
  slug: string
  open: (page: Page) => void
}) {
  const radii = useControlRadii()
  const { width } = useWindowDimensions()
  const [language, choose] = useState<"ar" | "en" | "he">("ar")
  const [method, setMethod] = useState<"Command" | "Manual" | "Native">(
    "Command"
  )
  const reference = Platform.OS === "macos" ? referenceFor(slug) : undefined
  const methods = reference?.items
    ? (["Command", "Manual", "Native"] as const)
    : (["Command", "Manual"] as const)
  const p = usePalette()
  const [dividerInset, setDividerInset] = useState(0)
  const article = componentArticle(slug)
  const examples = examplesFor(slug)
  const { files, hideCode, usage } = article
  const Demo = componentDemos[slug]
  return (
    <View style={{ gap: Platform.OS === "macos" ? 48 : 32 }}>
      {guide ? (
        <Text type="body">
          Select Save with the username empty to see the validation message.
          Enter vega_user and save again to see the submitted value in a toast.
        </Text>
      ) : (
        <ArticleNote slug={slug} position="before" open={open} />
      )}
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
          // Keep the source divider at the next whole logical point without
          // rounding the individual children or changing their line boxes.
          onLayout={
            Platform.OS === "macos"
              ? ({ nativeEvent: { layout } }) =>
                  setDividerInset(Math.ceil(layout.height) - layout.height)
              : undefined
          }
          style={[
            { alignItems: "center", marginBottom: dividerInset },
            previewLayout(article, width),
          ]}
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
      {guide ? (
        formSections.map(({ title, body }, i) => (
          <View key={title} style={{ gap: 12 }}>
            <ArticleHeading>{title}</ArticleHeading>
            <Text type="body">{body}</Text>
            {i === 0 && <CodeLine snippet={installation} name="installation" />}
            <Action
              style={{ alignSelf: "flex-start" }}
              onPress={() =>
                open(
                  i === 0
                    ? library.Foundations[0]
                    : library.Components.find((item) => item.slug === "field")!
                )
              }
            >
              {i === 0 ? "Installation" : "Field"}
            </Action>
          </View>
        ))
      ) : (
        <>
          <ArticleNote slug={slug} position="after" open={open} />
          <View style={{ gap: 12 }}>
            <ArticleHeading>Installation</ArticleHeading>
            <View style={{ flexDirection: "row", gap: 16 }}>
              {methods.map((item) => (
                <Action
                  key={item}
                  testID={"install-" + item}
                  accessibilityLabel={item}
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
                      color:
                        method === item ? p.foreground : p["muted-foreground"],
                    }}
                  >
                    {item}
                  </Text>
                </Action>
              ))}
            </View>
            {method === "Command" && reference?.items ? (
              <RegistryCommand slug={slug} />
            ) : method === "Manual" && reference?.items ? (
              <ManualInstall slug={slug} />
            ) : method === "Command" ? (
              <CodeLine snippet={installation} name="installation" />
            ) : (
              <>
                <Text type="body-sm">
                  Install the native package and SVG renderer, register the Vega
                  fonts, and mount OverlayHost at your app’s root.
                </Text>
                {method === "Native" && (
                  <CodeLine snippet={installation} name="installation" />
                )}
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
          {reference && (
            <ReferenceSections
              rows={reference.guides}
              slug={slug}
              open={open}
            />
          )}
          {slug === "tabs" && (
            <View style={{ gap: 16 }}>
              {!reference && <ArticleHeading>Examples</ArticleHeading>}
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
          {examples.length > 0 && (
            <View style={{ gap: 16 }}>
              {(reference ? reference.examplesHeading : slug !== "chart") && (
                <ArticleHeading>Examples</ArticleHeading>
              )}
              <NativeExamples rows={examples} slug={slug} open={open} />
            </View>
          )}
          {reference && (
            <ReferenceSections
              rows={reference.sections}
              slug={slug}
              open={open}
            />
          )}
        </>
      )}
    </View>
  )
}
