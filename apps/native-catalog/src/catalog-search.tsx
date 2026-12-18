import React, { useEffect, useRef, useState } from "react"
import {
  Action,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Overlay,
  Text,
  keyboardProps,
  useHoverIntent,
  usePalette,
} from "@jackkkonggg/vega-native"
import { colors, radii } from "@jackkkonggg/vega-tokens"
import {
  Platform,
  NativeModules,
  DeviceEventEmitter,
  ScrollView,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native"

import { library, matchingPages, searchRows, type Page } from "./catalog-model"
import { Glyph } from "./galleries/glyph"
import { registryCommand } from "./reference-model"
import { useManager } from "./registry-command"

export function CatalogSearch({
  close,
  open,
  trigger,
}: {
  close: () => void
  open: (page: Page) => void
  trigger: React.RefObject<View | null>
}) {
  const restore = useRef(trigger.current)
  return (
    <Overlay
      placement="dialog"
      preferredWidth={Platform.OS === "macos" ? 448 : undefined}
      trapFocus
      returnFocus={restore}
      onDismiss={close}
    >
      <SearchContents
        close={close}
        open={(page) => {
          restore.current = null
          close()
          open(page)
        }}
      />
    </Overlay>
  )
}
function Shortcut({ children }: { children: string }) {
  const p = usePalette()
  return (
    <View
      style={{
        height: 20,
        paddingHorizontal: 4,
        justifyContent: "center",
        backgroundColor: p.background,
        borderWidth: 1,
        borderColor: p.border,
        borderRadius: radii.sm,
      }}
    >
      <Text
        type="label"
        style={{ fontSize: 11.2, lineHeight: 16, color: p["muted-foreground"] }}
      >
        {children}
      </Text>
    </View>
  )
}

function SearchContents({
  close,
  open,
}: {
  close: () => void
  open: (page: Page) => void
}) {
  const desktop = Platform.OS === "macos"
  const { height } = useWindowDimensions()
  const p = usePalette(),
    input = useRef<TextInput>(null),
    list = useRef<ScrollView>(null)
  const dark = p === colors.dark
  const [query, search] = useState(""),
    [selected, select] = useState(0)
  // Keys can arrive before the typed query renders, so the key handlers read the latest query and row from here
  // rather than from the render they were created in.
  const latest = useRef({ query, selected })
  const locations = useRef(new Map<string, number>())
  const entries = React.useMemo(() => pagesFor(query), [query])
  const [navigated, setNavigated] = useState(false)
  const [limit, setLimit] = useState(12)
  const visible = desktop ? entries.slice(0, limit) : entries
  const item = entries[selected]
  const manager = useManager()
  const command =
    desktop &&
    item?.section === "Components" &&
    item.slug &&
    item.installable !== false &&
    item.category === "Components"
      ? registryCommand(manager, item.slug)
      : ""
  useEffect(() => {
    if (!desktop || !command) return
    const listener = DeviceEventEmitter.addListener("vegaInstallCopied", close)
    NativeModules.VegaCatalogCommands.setInstallCommand(command)
    return () => {
      listener.remove()
      NativeModules.VegaCatalogCommands.setInstallCommand("")
    }
  }, [command, desktop, close])
  const hoverMoves = useHoverIntent([query])
  function choose(i: number) {
    setNavigated(true)
    latest.current.selected = i
    select(i)
  }
  useEffect(() => {
    const frame = requestAnimationFrame(() => input.current?.focus())
    return () => cancelAnimationFrame(frame)
  }, [])
  function move(delta: number) {
    const current = pagesFor(latest.current.query)
    if (!current.length) return
    const i =
      (latest.current.selected + delta + current.length) % current.length
    choose(i)
    if (i >= limit) setLimit(i + 12)
    const entry = current[i]
    requestAnimationFrame(() =>
      list.current?.scrollTo({
        y: Math.max(0, (locations.current.get(rowKey(entry)) ?? i * 36) - 105),
        animated: false,
      })
    )
  }
  const keys = {
    enableFocusRing: false,
    ...keyboardProps(["ArrowUp", "ArrowDown", "Escape"], (key) => {
      if (key === "Escape") close()
      else move(key === "ArrowDown" ? 1 : -1)
    }),
  }
  return (
    <View
      {...keyboardProps(["Escape"], close)}
      style={{
        padding: 8,
        gap: 8,
        backgroundColor: desktop && dark ? "#171717" : p.card,
        ...(desktop && { paddingTop: 12, paddingBottom: 0, gap: 4 }),
      }}
    >
      <InputGroup
        style={{
          minHeight: desktop ? 32 : 44,
          paddingHorizontal: 12,
          backgroundColor: desktop
            ? dark
              ? "#ffffff0b"
              : "#13131611"
            : p.background,
          ...(desktop && { marginHorizontal: 4, paddingHorizontal: 8 }),
        }}
      >
        <InputGroupInput
          aria-label="Search documentation"
          ref={input}
          testID="catalog-search-input"
          placeholder="Search documentation…"
          value={query}
          onChangeText={(value) => {
            latest.current.query = value
            setLimit(12)
            search(value)
            choose(0)
            list.current?.scrollTo({ y: 0, animated: false })
          }}
          onSubmitEditing={() => {
            const entry = pagesFor(latest.current.query)[
              latest.current.selected
            ]
            if (entry) open(entry)
          }}
          returnKeyType="go"
          autoCorrect={false}
          autoCapitalize="none"
          {...(desktop ? keys : {})}
        />
        <InputGroupAddon>
          {
            <Glyph
              name="MagnifyingGlass"
              size={16}
              color={p["muted-foreground"]}
            />
          }
        </InputGroupAddon>
      </InputGroup>
      <ScrollView
        ref={list}
        scrollEventThrottle={64}
        onScroll={({ nativeEvent: e }) => {
          if (
            desktop &&
            limit < entries.length &&
            e.contentOffset.y + e.layoutMeasurement.height >
              e.contentSize.height - 90
          )
            setLimit(limit + 15)
        }}
        keyboardShouldPersistTaps="handled"
        style={{
          height: desktop
            ? Math.max(80, Math.min(320, height - 128))
            : Math.min(290, height * 0.3),
        }}
        contentContainerStyle={{
          padding: desktop ? 0 : 4,
          gap: desktop ? 0 : 2,
          backgroundColor: desktop ? "transparent" : p.background,
        }}
      >
        {visible.map((entry, i) => (
          <View
            key={rowKey(entry)}
            onLayout={(e) =>
              locations.current.set(rowKey(entry), e.nativeEvent.layout.y)
            }
          >
            {entry.category !== entries[i - 1]?.category && (
              <Text
                type="caption"
                style={{
                  color: p["muted-foreground"],
                  padding: desktop ? 12 : 8,
                  ...(desktop && { paddingBottom: 4 }),
                }}
              >
                {entry.category}
              </Text>
            )}
            <Action
              highlightDuration={0}
              active={i === selected}
              testID={
                entry.category === "Search Results" ||
                entry.category === "Pages"
                  ? "result-" + rowKey(entry)
                  : "entry-" + entry.section.toLowerCase() + "-" + entry.slug
              }
              accessibilityLabel={entry.label}
              accessibilityState={{ selected: i === selected }}
              onPress={() => open(entry)}
              onHoverIn={(e) => {
                if (hoverMoves(e)) choose(i)
              }}
              style={{
                minHeight: desktop ? 36 : 44,
                ...(desktop && {
                  paddingHorizontal: 12,
                  borderRadius: radii.md,
                  borderColor: i === selected ? p.input : "transparent",
                  ...(i === selected && {
                    backgroundColor: dark ? "#ffffff12" : "#1313161c",
                  }),
                }),
                paddingVertical: 2,
                gap: 10,
              }}
            >
              {entry.category !== "Search Results" &&
                (desktop && entry.category === "Components" ? (
                  <View
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: 8,
                      borderStyle: "dashed",
                      borderColor: p["muted-foreground"],
                      borderWidth: 1,
                    }}
                  />
                ) : (
                  <Glyph
                    name={desktop ? "ArrowRight" : "File"}
                    size={16}
                    color={desktop ? p.foreground : p["muted-foreground"]}
                  />
                ))}
              <Text
                accessible={false}
                type="body-sm"
                numberOfLines={1}
                style={{ flex: 1 }}
              >
                {entry.category === "Search Results" ? (
                  <HighlightedLabel label={entry.label} query={query} />
                ) : (
                  entry.label
                )}
              </Text>
              {!desktop && (
                <Text
                  accessible={false}
                  type="caption"
                  style={{ color: p["muted-foreground"] }}
                >
                  {entry.section}
                </Text>
              )}
            </Action>
          </View>
        ))}
        {!entries.length && (
          <Text
            type="body-sm"
            style={{
              color: p["muted-foreground"],
              textAlign: "center",
              marginVertical: 50,
            }}
          >
            No results found.
          </Text>
        )}
      </ScrollView>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: desktop ? 8 : 12,
          minHeight: desktop ? 40 : 24,
          paddingHorizontal: desktop ? 16 : 8,
          ...(desktop && {
            marginHorizontal: -8,
            borderTopWidth: 1,
            borderColor: dark ? "#404040" : "#f5f5f5",
            backgroundColor: dark ? "#262626" : "#fafafa",
          }),
        }}
      >
        {desktop ? (
          item &&
          navigated && (
            <>
              <Shortcut>↵</Shortcut>
              <Text type="caption" style={{ color: p["muted-foreground"] }}>
                Go to Page
              </Text>
            </>
          )
        ) : (
          <Text type="caption" style={{ color: p["muted-foreground"] }}>
            Search catalog
          </Text>
        )}
        {command ? (
          <>
            <View style={{ width: 1, height: 16, backgroundColor: p.border }} />
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                flex: 1,
              }}
            >
              <Shortcut>⌘</Shortcut>
              <Shortcut>C</Shortcut>
              <Text
                numberOfLines={1}
                type="caption"
                style={{ flex: 1, fontSize: 12, color: p["muted-foreground"] }}
              >
                {command}
              </Text>
            </View>
          </>
        ) : (
          <View style={{ flex: 1 }} />
        )}
        {!desktop && (
          <Action
            accessibilityLabel="Close search"
            onPress={close}
            style={{ minHeight: 24, paddingVertical: 0 }}
          >
            <Text accessible={false} type="metadata">
              Close
            </Text>
          </Action>
        )}
      </View>
    </View>
  )
}

type Row = ReturnType<typeof searchRows>[number]
function rowKey(row: Row) {
  return [row.category, row.section, row.slug, row.anchor, row.label].join("-")
}
function pagesFor(query: string): Row[] {
  if (Platform.OS === "macos") return searchRows(query)
  return (
    query.trim()
      ? matchingPages(query)
      : [...library.Foundations, ...library.Components.slice(0, 6)]
  ).map((page) => ({
    ...page,
    label: page.title,
    category: query.trim() ? "Results" : "Getting Started",
  }))
}

function HighlightedLabel({ label, query }: { label: string; query: string }) {
  const term = query.trim()
  const start = label.toLowerCase().indexOf(term.toLowerCase())
  if (start < 0 || !term) return label
  return (
    <>
      {label.slice(0, start)}
      <Text type="body-sm" style={{ fontWeight: "600" }}>
        {label.slice(start, start + term.length)}
      </Text>
      {label.slice(start + term.length)}
    </>
  )
}
