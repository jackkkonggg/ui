import React, { useState } from "react"
import {
  Accordion,
  Button,
  nativeTextStyle,
  Panel,
  Select,
  Tabs,
  Text,
  TextField,
  usePalette,
} from "@jackkkonggg/vega-native"
import {
  breakpoints,
  colors,
  fontFamilies,
  radii,
  textStyle,
  typography,
  type ColorRole,
  type TypeRole,
} from "@jackkkonggg/vega-tokens"
import { Image, StyleSheet, useColorScheme, View } from "react-native"
import { SvgXml } from "react-native-svg"

import fixtures from "./foundation-fixtures.json"
import { exportText } from "./galleries/export-text"

function Note({ children }: { children: React.ReactNode }) {
  const p = usePalette()
  return (
    <Text type="body-sm" style={{ color: p["muted-foreground"] }}>
      {children}
    </Text>
  )
}

const roles = Object.keys(typography) as TypeRole[]
const widths = {
  compact: 0,
  medium: breakpoints.medium,
  large: breakpoints.large,
}
const sizes = Object.keys(widths) as (keyof typeof widths)[]
const sizeOptions = sizes.map((value) => ({
  value,
  label: value[0].toUpperCase() + value.slice(1),
}))

export function Typography() {
  const palette = usePalette(),
    [size, resize] = useState<keyof typeof widths>("compact"),
    [sample, edit] = useState(""),
    [digits, selectDigits] = useState("proportional-nums"),
    [letters, selectLetters] = useState("original"),
    [width, resizePage] = useState(0)
  const letterVariant =
    letters === "ss01"
      ? "stylistic-one"
      : letters === "ss02"
        ? "stylistic-two"
        : undefined
  return (
    <View
      style={styles.sections}
      onLayout={(event) => resizePage(event.nativeEvent.layout.width)}
    >
      <Text style={{ color: palette["muted-foreground"], maxWidth: 900 }}>
        Vega uses Onest for interface text and{" "}
        <Text type="metadata">IBM Plex Mono</Text> for code, metadata, and
        numeric readouts. Onest spans weights 100–900. IBM Plex Mono uses Medium
        (500) and Semibold (600).
      </Text>
      <View style={styles.scaleHeader}>
        <View style={{ flexGrow: 1, gap: 4 }}>
          <Text type="section-title" accessibilityRole="header">
            Type scale
          </Text>
          <Note>
            {roles.length} roles. Sizes and line heights are in points.
          </Note>
        </View>
        <View style={{ width: width >= 625 ? 192 : 155, maxWidth: "100%" }}>
          <Select
            label="Preview size"
            value={size}
            options={sizeOptions}
            onValueChange={(next) => {
              if (next in widths) resize(next as keyof typeof widths)
            }}
          />
        </View>
        {width >= 625 && (
          <Text
            type="caption"
            style={{ color: palette["muted-foreground"], paddingBottom: 8 }}
          >
            {size === "compact"
              ? "Below " + widths.medium + " pt"
              : size === "large"
                ? widths.large + " pt and up"
                : widths.medium + "–" + (widths.large - 1) + " pt"}
          </Text>
        )}
      </View>
      <View style={{ borderBottomWidth: 1, borderColor: palette.border }}>
        {roles.map((role) => {
          const style = textStyle(role, widths[size]),
            metrics = typography[role],
            name = fixtures.roleNames[role],
            digits =
              metrics.fontFamily === fontFamilies.mono
                ? "Monospaced"
                : metrics.figures === "tabular"
                  ? "Tabular"
                  : "Proportional"
          const details = [
            ["Family", style.fontFamily],
            ["Weight", style.fontWeight],
            ["Size", style.fontSize + " pt"],
            ["Letter spacing", metrics.trackingEm + " em"],
            ["Line height", Number(style.lineHeight.toFixed(2)) + " pt"],
            [
              "Case",
              style.textTransform === "uppercase" ? "Uppercase" : "As written",
            ],
            ["Digits", digits],
          ]
          return (
            <View
              key={role}
              style={[styles.specimen, { borderColor: palette.border }]}
            >
              <View
                style={{
                  flexBasis: width >= 700 ? "42%" : 230,
                  flexGrow: 1,
                  gap: 8,
                  minWidth: 0,
                }}
              >
                <Text type="label-strong">{name}</Text>
                <Text type={role} style={nativeTextStyle(role, widths[size])}>
                  {fixtures.samples[role]}
                </Text>
              </View>
              <View
                accessible
                accessibilityLabel={[
                  style.fontFamily,
                  style.fontWeight,
                  style.fontSize + " pt",
                  "tracking " + metrics.trackingEm + " em",
                  "leading " + Number(style.lineHeight.toFixed(2)) + " pt",
                  digits + " digits",
                  style.textTransform === "uppercase"
                    ? "Uppercase"
                    : "As written",
                ].join(" · ")}
                style={styles.metrics}
              >
                {details.map(([label, value]) => (
                  <View key={label} style={styles.metric}>
                    <Text
                      accessible={false}
                      type="caption"
                      style={{ color: palette["muted-foreground"] }}
                    >
                      {label}
                    </Text>
                    <Text
                      accessible={false}
                      type="body-sm"
                      style={{ fontVariant: ["tabular-nums"] }}
                    >
                      {value}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )
        })}
      </View>
      <Panel style={{ gap: 16 }}>
        <Text type="heading" accessibilityRole="header">
          Onest playground
        </Text>
        <View style={styles.playground}>
          <Text
            type="section-title"
            style={{
              fontVariant: [
                ...(letterVariant ? ([letterVariant] as const) : []),
                digits === "tabular-nums"
                  ? "tabular-nums"
                  : "proportional-nums",
              ],
            }}
          >
            {sample || "Gladly yours · 0123456789"}
          </Text>
        </View>
        <TextField
          label="Your sample"
          placeholder="Gladly yours · 0123456789"
          value={sample}
          onChangeText={edit}
        />
        <Select
          label="Letterforms"
          value={letters}
          options={fixtures.letterExamples
            .filter((item) => ["original", "ss01", "ss02"].includes(item.value))
            .map((item) => ({ value: item.value, label: item.label }))}
          onValueChange={selectLetters}
        />
        {letters !== "original" && (
          <Note>
            {
              fixtures.letterExamples.find((item) => item.value === letters)
                ?.hint
            }
          </Note>
        )}
        <Select
          label="Digits"
          value={digits}
          options={[
            { value: "proportional-nums", label: "Proportional" },
            { value: "tabular-nums", label: "Tabular" },
          ]}
          onValueChange={selectDigits}
        />
        <Note>
          Tabular digits occupy equal widths, so changing numbers stay aligned.
          Proportional digits follow the shape of each character.
        </Note>
      </Panel>
      <View style={{ gap: 10 }}>
        <Text type="heading" accessibilityRole="header">
          Onest feature reference
        </Text>
        <Note>
          The font contains 16 OpenType features. The native preview above lets
          you compare stylistic sets and digit widths.
        </Note>
        <Accordion
          items={[
            {
              id: "text",
              title: "Text features",
              entries: fixtures.textFeatures,
            },
            {
              id: "forms",
              title: "Letterforms and digits",
              entries: [
                ...fixtures.letterExamples
                  .filter((item) => item.tag)
                  .map((item) => ({
                    tag: item.tag!,
                    name: item.label,
                    description: item.hint!,
                    sample: "gladly",
                  })),
                {
                  tag: "aalt",
                  name: "Alternate glyphs",
                  description:
                    "Three alternate forms are available for the letter a.",
                  sample: "a",
                },
                {
                  tag: "pnum",
                  name: "Proportional figures",
                  description: "Digits follow their natural widths.",
                  sample: "11:11 · 88:88",
                },
                {
                  tag: "tnum",
                  name: "Tabular figures",
                  description:
                    "Equal digit widths keep times and columns aligned.",
                  sample: "11:11 · 88:88",
                },
              ],
            },
            {
              id: "shaping",
              title: "Character shaping",
              entries: fixtures.shapingFeatures,
            },
          ].map(({ id, title, entries }) => ({
            id,
            title,
            content: (
              <View style={{ gap: 15 }}>
                {entries.map((item) => (
                  <View key={item.tag} style={{ gap: 3 }}>
                    <Text type="label-strong">
                      {item.name} · {item.tag}
                    </Text>
                    <Note>{item.description}</Note>
                    <Text type="heading">{item.sample}</Text>
                  </View>
                ))}
              </View>
            ),
          }))}
        />
      </View>
    </View>
  )
}

export function Branding() {
  const p = usePalette(),
    [notice, tell] = useState(""),
    [width, resize] = useState(0)
  function asset(name: keyof typeof fixtures.brand, label: string) {
    return (
      <Button
        size="sm"
        variant="outline"
        onPress={async () => {
          try {
            await exportText(fixtures.brand[name], "vega-" + name + ".svg")
            tell("")
          } catch {
            tell("Couldn’t export the SVG. Try again.")
          }
        }}
      >
        {label}
      </Button>
    )
  }
  return (
    <View
      style={[styles.sections, { gap: width >= 625 ? 32 : 20 }]}
      onLayout={(event) => resize(event.nativeEvent.layout.width)}
    >
      <Text style={{ color: p["muted-foreground"], maxWidth: 640 }}>
        Vega’s wordmark, aperture mark, and app icons. Download the original
        artwork for use on light and dark surfaces.
      </Text>
      <Panel style={{ padding: 0, gap: 0, overflow: "hidden" }}>
        <View style={styles.split}>
          {[
            { name: "On dark", bg: "#18181b", fg: "#fafafa" },
            { name: "On light", bg: "#f4f4f5", fg: "#18181b" },
          ].map(({ name, bg, fg }) => (
            <View
              key={name}
              style={[
                styles.brandTile,
                {
                  backgroundColor: bg,
                  minHeight: width >= 860 ? 256 : width >= 560 ? 224 : 160,
                },
              ]}
            >
              <Image
                accessible
                accessibilityLabel={"Vega wordmark " + name.toLowerCase()}
                resizeMode="contain"
                source={require("./brand-wordmark.png")}
                style={{
                  width: "80%",
                  maxWidth: 288,
                  height: 64,
                  tintColor: fg,
                }}
              />
              <View style={{ position: "absolute", left: 16, bottom: 12 }}>
                <Text type="tag" style={{ color: fg }}>
                  {name}
                </Text>
              </View>
            </View>
          ))}
        </View>
        <View
          style={[
            styles.inset,
            { borderColor: p.border, borderTopWidth: StyleSheet.hairlineWidth },
          ]}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 16,
              justifyContent: "space-between",
            }}
          >
            <View style={{ gap: 4, flexGrow: 1, flexBasis: 270, minWidth: 0 }}>
              <Text accessibilityRole="header" type="heading">
                Wordmark
              </Text>
              <Note>
                The aperture sits beside VEGA, set in uppercase Onest Bold (700)
                with 0.22em letter spacing. The SVG includes the letter
                outlines.
              </Note>
            </View>
            {asset("wordmark", "Wordmark SVG")}
          </View>
        </View>
      </Panel>
      <View style={styles.cards}>
        <Panel style={styles.assetCard}>
          <SvgXml
            accessibilityLabel="Aperture mark"
            xml={fixtures.brand.mark.replaceAll("currentColor", p.foreground)}
            width={43}
            height={56}
          />
          <Text type="heading">Aperture mark</Text>
          <Note>
            Two bars lean 14° from vertical, like a projector beam through a
            curtain. Use the mark on its own where space is tight.
          </Note>
          {asset("mark", "Mark SVG")}
        </Panel>
        <Panel style={styles.assetCard}>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {(["icon", "icon-light"] as const).map((key) => (
              <View
                key={key}
                style={{ borderRadius: radii.lg, overflow: "hidden" }}
              >
                <SvgXml
                  xml={fixtures.brand[key]}
                  accessibilityLabel={
                    key === "icon" ? "Dark app icon" : "Light app icon"
                  }
                  width={56}
                  height={56}
                />
              </View>
            ))}
          </View>
          <Text type="heading">App icons</Text>
          <Note>
            The square icon keeps the aperture legible in browser tabs,
            bookmarks, and home screens. Each SVG includes its background.
          </Note>
          <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
            {asset("icon", "Dark icon SVG")}
            {asset("icon-light", "Light icon SVG")}
          </View>
        </Panel>
      </View>
      {!!notice && (
        <Text type="body-sm" accessibilityLiveRegion="polite">
          {notice}
        </Text>
      )}
    </View>
  )
}

const colorGroups: { name: string; includes: (role: ColorRole) => boolean }[] =
  [
    {
      name: "Surfaces and text",
      includes: (r) =>
        [
          "background",
          "foreground",
          "card",
          "card-foreground",
          "popover",
          "popover-foreground",
          "muted",
          "muted-foreground",
        ].includes(r),
    },
    {
      name: "Controls and feedback",
      includes: (r) =>
        !r.startsWith("chart-") &&
        !r.startsWith("sidebar") &&
        ![
          "background",
          "foreground",
          "card",
          "card-foreground",
          "popover",
          "popover-foreground",
          "muted",
          "muted-foreground",
        ].includes(r),
    },
    { name: "Charts", includes: (r) => r.startsWith("chart-") },
    { name: "Sidebar", includes: (r) => r.startsWith("sidebar") },
  ]
export function Colors() {
  const system = useColorScheme(),
    [mode, set] = useState<"light" | "dark">(
      system === "dark" ? "dark" : "light"
    ),
    p = usePalette(),
    palette = colors[mode]
  return (
    <View style={styles.sections}>
      <View style={styles.scaleHeader}>
        <View style={{ flexGrow: 1, flexBasis: 210 }}>
          <Note>
            Semantic color roles for surfaces, controls, charts, and navigation.
          </Note>
        </View>
        <Tabs
          label="Palette"
          value={mode}
          options={[
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
          ]}
          onValueChange={(v) => set(v === "light" ? "light" : "dark")}
        />
      </View>
      {colorGroups.map((group) => (
        <View key={group.name} style={{ gap: 12 }}>
          <Text type="heading" accessibilityRole="header">
            {group.name}
          </Text>
          <View style={styles.cards}>
            {(Object.keys(palette) as ColorRole[])
              .filter(group.includes)
              .map((role) => (
                <View
                  key={role}
                  style={{
                    flexBasis: 142,
                    flexGrow: 1,
                    minWidth: 0,
                    maxWidth: 258,
                    borderWidth: 1,
                    borderColor: p.border,
                    borderRadius: radii.lg,
                    overflow: "hidden",
                  }}
                >
                  <View
                    style={{ height: 55, backgroundColor: palette.background }}
                  >
                    <View style={{ flex: 1, backgroundColor: palette[role] }} />
                  </View>
                  <View
                    style={{
                      padding: 10,
                      gap: 2,
                      borderTopWidth: 1,
                      borderColor: p.border,
                      backgroundColor: p.card,
                    }}
                  >
                    <Text type="label-strong">{role}</Text>
                    <Text
                      type="metadata"
                      style={{ color: p["muted-foreground"] }}
                    >
                      {palette[role]}
                    </Text>
                  </View>
                </View>
              ))}
          </View>
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  sections: { gap: 24 },
  scaleHeader: {
    flexDirection: "row",
    alignItems: "flex-end",
    flexWrap: "wrap",
    gap: 12,
  },
  specimen: {
    borderTopWidth: 1,
    paddingVertical: 20,
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 20,
  },
  metrics: {
    flexGrow: 1,
    flexBasis: 285,
    minWidth: 0,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  metric: { width: "22%", minWidth: 65, gap: 2 },
  playground: { minHeight: 90, justifyContent: "center" },
  split: { flexDirection: "row", flexWrap: "wrap" },
  brandTile: {
    flexGrow: 1,
    flexBasis: 240,
    minHeight: 172,
    justifyContent: "center",
    alignItems: "center",
  },
  inset: { padding: 20, gap: 6 },
  cards: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  assetCard: { flexGrow: 1, flexBasis: 240, minWidth: 0 },
})
