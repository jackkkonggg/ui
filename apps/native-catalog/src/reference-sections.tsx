import { Text, usePalette } from "@jackkkonggg/vega-native"
import { ScrollView, View } from "react-native"

import { CodeLine } from "./article-code"
import { Anchor } from "./article-index"
import { foundationCode } from "./article-source"
import type { Page } from "./catalog-model"
import { ArticleTable, Prose } from "./foundation-article"
import type { ReferenceSection } from "./reference-model"

export function ReferenceSections({
  slug,
  open,
  rows,
}: {
  slug: string
  open: (page: Page) => void
  rows: ReferenceSection[]
}) {
  const p = usePalette()
  return (
    <>
      {rows.map(({ id, title, blocks, apiIndex }) => (
        <View key={id} style={{ gap: 12 }}>
          <Anchor name={id}>
            <Text
              testID={"heading-" + id}
              type="heading"
              accessibilityRole="header"
              style={{
                fontSize: apiIndex !== undefined ? 17 : 19,
                lineHeight: 26,
                fontWeight: "600",
              }}
            >
              {title}
            </Text>
          </Anchor>
          {id === "API Reference" && (
            <Text type="body-sm" style={{ color: p["muted-foreground"] }}>
              Web · ui-sdk
            </Text>
          )}
          {blocks.map((block, i) => {
            if (block.startsWith("```text"))
              return (
                <ScrollView
                  key={i}
                  horizontal
                  style={{
                    backgroundColor: p.card,
                    borderRadius: 8,
                    borderWidth: 1,
                    borderColor: p.border,
                  }}
                >
                  <Text selectable type="metadata" style={{ padding: 16 }}>
                    {block.split("\n").slice(1, -1).join("\n")}
                  </Text>
                </ScrollView>
              )
            if (block.startsWith("```"))
              return (
                <CodeLine
                  key={i}
                  name={id + "-" + i}
                  snippet={foundationCode(block)}
                />
              )
            if (block.startsWith("|"))
              return (
                <ArticleTable key={i} block={block} open={open} slug={slug} />
              )
            return (
              <Prose key={i} open={open} slug={slug}>
                {block}
              </Prose>
            )
          })}
        </View>
      ))}
    </>
  )
}
