import React, { useState } from "react"
import {
  Action,
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Field,
  FieldLabel,
  Input,
  Panel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Tabs,
  TabsList,
  TabsTrigger,
  Text,
  nativeTextStyle,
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
import { StyleSheet, useColorScheme, View } from "react-native"

import { Anchor } from "./article-index"
import fixtures from "./foundation-fixtures.json"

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

export function Typography({
  openRules,
  openFeatures,
}: { openRules?: () => void; openFeatures?: () => void } = {}) {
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
      {openRules && (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 16 }}>
          <Action onPress={openRules} style={{ paddingHorizontal: 0 }}>
            <Text type="label" style={{ textDecorationLine: "underline" }}>
              Typography rules
            </Text>
          </Action>
          <Action onPress={openFeatures} style={{ paddingHorizontal: 0 }}>
            <Text type="label" style={{ textDecorationLine: "underline" }}>
              Explore Onest’s OpenType features
            </Text>
          </Action>
        </View>
      )}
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
          <Field>
            <FieldLabel>Preview size</FieldLabel>
            <Select
              value={size}
              onValueChange={(next) => {
                if (next in widths) resize(next as keyof typeof widths)
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {sizeOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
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
        <Anchor name="features">
          <Text type="heading" accessibilityRole="header">
            Onest playground
          </Text>
        </Anchor>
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
        <Field>
          <FieldLabel>Your sample</FieldLabel>
          <Input
            placeholder="Gladly yours · 0123456789"
            value={sample}
            onValueChange={edit}
          />
        </Field>
        <Field>
          <FieldLabel>Letterforms</FieldLabel>
          <Select value={letters} onValueChange={selectLetters}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {fixtures.letterExamples
                .filter((item) =>
                  ["original", "ss01", "ss02"].includes(item.value)
                )
                .map((item) => ({ value: item.value, label: item.label }))
                .map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </Field>
        {letters !== "original" && (
          <Note>
            {
              fixtures.letterExamples.find((item) => item.value === letters)
                ?.hint
            }
          </Note>
        )}
        <Field>
          <FieldLabel>Digits</FieldLabel>
          <Select value={digits} onValueChange={selectDigits}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[
                { value: "proportional-nums", label: "Proportional" },
                { value: "tabular-nums", label: "Tabular" },
              ].map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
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
        <Accordion>
          {[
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
          ].map(({ id, title, entries }) => (
            <AccordionItem key={id} value={id}>
              <AccordionTrigger>{title}</AccordionTrigger>
              <AccordionContent>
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
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </View>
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
          value={mode}
          onValueChange={(v) => set(v === "light" ? "light" : "dark")}
        >
          <TabsList aria-label="Palette">
            <TabsTrigger value="light">Light</TabsTrigger>
            <TabsTrigger value="dark">Dark</TabsTrigger>
          </TabsList>
        </Tabs>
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
  cards: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
})
