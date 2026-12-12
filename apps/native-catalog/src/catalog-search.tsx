import React, { useEffect, useRef, useState } from "react"
import {
  Action,
  InputGroup,
  Overlay,
  Text,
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
  const locations = useRef(new Map<string, number>())
  const entries = query.trim()
    ? matchingPages(query)
    : [...library.Foundations, ...library.Components.slice(0, 6)]
  useEffect(() => {
    const frame = requestAnimationFrame(() => input.current?.focus())
    return () => cancelAnimationFrame(frame)
  }, [])
  function move(delta: number) {
    if (!entries.length) return
    const i = (selected + delta + entries.length) % entries.length
    select(i)
    const entry = entries[i]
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
    keyDownEvents: ["ArrowUp", "ArrowDown", "Escape"].map((key) => ({ key })),
    onKeyDown: (event: {
      nativeEvent: { key: string }
      preventDefault(): void
      stopPropagation(): void
    }) => {
      const key = event.nativeEvent.key
      if (!["ArrowUp", "ArrowDown", "Escape"].includes(key)) return
      event.preventDefault()
      event.stopPropagation()
      if (key === "Escape") close()
      else move(key === "ArrowDown" ? 1 : -1)
    },
  }
  return (
    <View
      {...{
        keyDownEvents: [{ key: "Escape" }],
        onKeyDown: (event: {
          nativeEvent: { key: string }
          stopPropagation(): void
        }) => {
          if (event.nativeEvent.key === "Escape") {
            event.stopPropagation()
            close()
          }
        },
      }}
      style={{ padding: 8, gap: 8, backgroundColor: p.card }}
    >
      <InputGroup
        ref={input}
        testID="catalog-search-input"
        label="Search documentation"
        hideLabel
        placeholder="Search documentation…"
        value={query}
        onChangeText={(value) => {
          search(value)
          select(0)
          list.current?.scrollTo({ y: 0, animated: false })
        }}
        onSubmitEditing={() => {
          if (entries[selected]) open(entries[selected])
        }}
        returnKeyType="go"
        autoCorrect={false}
        autoCapitalize="none"
        start={
          <Glyph
            name="MagnifyingGlass"
            size={16}
            color={p["muted-foreground"]}
          />
        }
        containerStyle={{
          minHeight: 44,
          paddingHorizontal: 12,
          backgroundColor: p.background,
        }}
        {...(desktop ? keys : {})}
      />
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
              onHoverIn={() => select(i)}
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
