import { useState } from "react"
import { Table, Text, usePalette } from "@jackkkonggg/vega-native"
import { sharpRadii as radii } from "@jackkkonggg/vega-tokens"
import { Linking, View } from "react-native"

import { CodeLine } from "./article-code"
import { Anchor } from "./article-index"
import { foundationCode } from "./article-source"
import { referenceLink, type Page } from "./catalog-model"
import documents from "./foundation-docs.json"

type FoundationSlug = keyof typeof documents
type Open = (page: Page) => void

export function isFoundationArticle(slug: string): slug is FoundationSlug {
  return Object.hasOwn(documents, slug)
}

export function foundationMarkdown(slug: FoundationSlug) {
  const { title, description, blocks } = documents[slug]
  return ["# " + title, description, ...blocks].join("\n\n")
}

export function Prose({
  children,
  open,
  compact = false,
  slug,
}: {
  children: string
  open: Open
  compact?: boolean
  slug?: string
}) {
  const p = usePalette()
  const fontSize = compact ? 14 : 15
  const lineHeight = compact ? 22 : 25
  const tokens = children.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g)
  const available = (path: string) =>
    path.startsWith("https://") || !!referenceLink(path, slug)
  const links = [...children.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].filter(
    ([, , path]) => available(path)
  )
  function follow(path: string) {
    const destination = referenceLink(path, slug)
    if (destination) open(destination)
    else if (path.startsWith("https://")) void Linking.openURL(path)
  }
  const text = (
    <Text
      accessible={links.length ? false : undefined}
      style={{ fontSize, lineHeight }}
    >
      {tokens.map((token, i) => {
        if (token.startsWith("`"))
          return (
            <Text
              key={i}
              type="metadata"
              style={{
                fontSize: fontSize - 1,
                lineHeight,
                backgroundColor: p.muted,
              }}
            >
              {token.slice(1, -1)}
            </Text>
          )
        if (token.startsWith("**"))
          return (
            <Text key={i} type="body-strong" style={{ fontSize, lineHeight }}>
              {token.slice(2, -2)}
            </Text>
          )
        const link = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
        if (link) {
          if (available(link[2]))
            return (
              <Text
                key={i}
                accessibilityRole="link"
                onPress={() => follow(link[2])}
                style={{
                  fontSize,
                  lineHeight,
                  textDecorationLine: "underline",
                }}
              >
                {link[1]}
              </Text>
            )
          return link[1]
        }
        return token
      })}
    </Text>
  )
  if (!links.length) return text
  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={children
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/\*\*|`/g, "")}
      accessibilityActions={links.map(([, name, path]) => ({
        name: path,
        label: name,
      }))}
      onAccessibilityAction={(event) => {
        follow(event.nativeEvent.actionName)
      }}
    >
      {text}
    </View>
  )
}

export function ArticleTable({
  block,
  open,
  slug,
}: {
  block: string
  open: Open
  slug?: string
}) {
  const rows = block.split("\n").map((line) =>
    line
      .slice(1, -1)
      .replaceAll("\\|", "\u0000")
      .split("|")
      .map((cell) => cell.trim().replaceAll("\u0000", "|"))
  )
  const [headers, , ...body] = rows
  const widths: Record<string, number> = {
    Role: 70,
    Default: 65,
    Class: 105,
    "Used for": 190,
    Variable: 175,
    "What you’re showing": 180,
    "Web role": 190,
    Example: 120,
  }
  return (
    <Table
      columns={headers.map((key) => ({
        key,
        label: key,
        width: widths[key],
        render: (row) => (
          <Prose compact open={open} slug={slug}>
            {String(row.cells[key])}
          </Prose>
        ),
      }))}
      rows={body.map((row, i) => ({
        id: String(i),
        cells: Object.fromEntries(headers.map((header, j) => [header, row[j]])),
      }))}
    />
  )
}

function Swatches() {
  const p = usePalette()
  const [width, setWidth] = useState(0)
  const surfaces = [
    ["Background", p.background, p.foreground],
    ["Card", p.card, p["card-foreground"]],
    ["Muted", p.muted, p["muted-foreground"]],
    ["Primary", p.primary, p["primary-foreground"]],
  ] as const
  const columns = width >= 480 ? 4 : 2
  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}
    >
      {surfaces.map(([label, backgroundColor, color]) => (
        <View
          key={label}
          style={{
            width: width ? (width - (columns - 1) * 8) / columns : "45%",
            borderColor: p.border,
            borderWidth: 1,
            borderRadius: radii.md,
            paddingHorizontal: 12,
            paddingVertical: 16,
            backgroundColor,
          }}
        >
          <Text type="body-sm" style={{ color }}>
            {label}
          </Text>
        </View>
      ))}
    </View>
  )
}

function TypeSample() {
  const p = usePalette()
  return (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "baseline",
        columnGap: 24,
        rowGap: 12,
        backgroundColor: p.card,
        borderColor: p.border,
        borderWidth: 1,
        borderRadius: radii.lg,
        paddingHorizontal: 16,
        paddingVertical: 12,
      }}
    >
      <Text type="tag">On dark</Text>
      <Text type="reading">Stereo</Text>
      <Text type="metadata">2h 46min</Text>
    </View>
  )
}

export function FoundationArticle({
  slug,
  open,
}: {
  slug: FoundationSlug
  open: Open
}) {
  return (
    <View style={{ gap: 16 }}>
      {documents[slug].blocks.map((block, index) => {
        if (block.startsWith("## "))
          return (
            <Anchor key={index} name={block.slice(3)}>
              <Text
                type="heading"
                accessibilityRole="header"
                style={{
                  marginTop: 12,
                  fontSize: 19,
                  lineHeight: 26,
                  fontWeight: "600",
                }}
              >
                {block.slice(3)}
              </Text>
            </Anchor>
          )
        if (block.startsWith("|"))
          return <ArticleTable key={index} block={block} open={open} />
        if (block.startsWith("```"))
          return (
            <CodeLine
              key={index}
              name={slug + "-snippet-" + (index + 1)}
              snippet={foundationCode(block)}
            />
          )
        if (block.startsWith("<div "))
          return block.includes("bg-background") ? (
            <Swatches key={index} />
          ) : (
            <TypeSample key={index} />
          )
        if (block.startsWith("- "))
          return (
            <View key={index} style={{ gap: 6, paddingLeft: 6 }}>
              {block.split("\n").map((line, i) => (
                <View
                  key={i}
                  style={{
                    flexDirection: "row",
                    alignItems: "flex-start",
                    gap: 10,
                  }}
                >
                  <Text
                    accessible={false}
                    style={{ fontSize: 15, lineHeight: 25 }}
                  >
                    •
                  </Text>
                  <View style={{ flex: 1 }}>
                    <Prose open={open}>{line.slice(2)}</Prose>
                  </View>
                </View>
              ))}
            </View>
          )
        return (
          <Prose key={index} open={open}>
            {block}
          </Prose>
        )
      })}
    </View>
  )
}
