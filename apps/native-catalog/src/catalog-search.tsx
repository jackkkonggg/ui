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
import {
  Platform,
  ScrollView,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native"

import { library, matchingPages, type Page } from "./catalog-model"
import { Glyph } from "./galleries/glyph"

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
  const [query, search] = useState(""),
    [selected, select] = useState(0)
  // Keys can arrive before the typed query renders, so the key handlers read the latest query and row from here
  // rather than from the render they were created in.
  const latest = useRef({ query, selected })
  const locations = useRef(new Map<string, number>())
  const entries = pagesFor(query)
  const hoverMoves = useHoverIntent([query])
  function choose(i: number) {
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
    const entry = current[i]
    list.current?.scrollTo({
      y: Math.max(
        0,
        (locations.current.get(entry.section + entry.slug) ?? 0) - 105
      ),
      animated: false,
    })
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
      style={{ padding: 8, gap: 8, backgroundColor: p.card }}
    >
      <InputGroup
        style={{
          minHeight: 44,
          paddingHorizontal: 12,
          backgroundColor: p.background,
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
        keyboardShouldPersistTaps="handled"
        style={{ height: desktop ? 290 : Math.min(290, height * 0.3) }}
        contentContainerStyle={{
          padding: 4,
          gap: 2,
          backgroundColor: p.background,
        }}
      >
        <Text
          type="caption"
          style={{ color: p["muted-foreground"], padding: 6 }}
        >
          {query.trim() ? "Results" : "Getting Started"}
        </Text>
        {entries.map((entry, i) => (
          <View
            key={entry.section + entry.slug}
            onLayout={(e) =>
              locations.current.set(
                entry.section + entry.slug,
                e.nativeEvent.layout.y
              )
            }
          >
            <Action
              active={i === selected}
              testID={"entry-" + entry.section.toLowerCase() + "-" + entry.slug}
              accessibilityLabel={entry.title}
              accessibilityState={{ selected: i === selected }}
              onPress={() => open(entry)}
              onHoverIn={(e) => {
                if (hoverMoves(e)) choose(i)
              }}
              style={{
                minHeight: desktop ? 34 : 44,
                paddingVertical: 2,
                gap: 10,
              }}
            >
              <Glyph name="File" size={14} color={p["muted-foreground"]} />
              <Text accessible={false} type="body-sm" style={{ flex: 1 }}>
                {entry.title}
              </Text>
              <Text
                accessible={false}
                type="caption"
                style={{ color: p["muted-foreground"] }}
              >
                {entry.section}
              </Text>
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
          justifyContent: "space-between",
          paddingHorizontal: 8,
        }}
      >
        <Text type="caption" style={{ color: p["muted-foreground"] }}>
          {desktop ? "↑ ↓  Navigate     ↵  Open" : "Search catalog"}
        </Text>
        <Action
          accessibilityLabel="Close search"
          onPress={close}
          style={{ minHeight: 24, paddingVertical: 0 }}
        >
          <Text accessible={false} type="metadata">
            {desktop ? "esc" : "Close"}
          </Text>
        </Action>
      </View>
    </View>
  )
}

/** The pages the search lists for `query`: its matches, or a starting set while it's empty. */
function pagesFor(query: string) {
  return query.trim()
    ? matchingPages(query)
    : [...library.Foundations, ...library.Components.slice(0, 6)]
}
