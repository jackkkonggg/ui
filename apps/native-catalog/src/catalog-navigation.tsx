import React, { useRef, useState } from "react"
import {
  Action,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
  ScrollFadeView,
  Text,
  usePalette,
} from "@jackkkonggg/vega-native"
import { Platform, ScrollView, View } from "react-native"

import {
  gettingStarted,
  groupPages,
  library,
  matchingPages,
  sectionLanding,
  sections,
  shortcuts,
  type Page,
} from "./catalog-model"
import { Glyph } from "./galleries/glyph"

export const indexCopy = {
  Components:
    "Browse Vega components, try their previews, and inspect the native source.",
  Charts:
    "Explore chart examples by family and inspect individual data points.",
  Blocks:
    "Browse page layouts for dashboards, authentication, sidebars, and settings.",
  Examples: "Try complete workflows built with Vega components.",
  Foundations: "The color system and typography shared across Vega products.",
}

export function Directory({
  page,
  query = "",
  open,
}: {
  page: Page
  query?: string
  open: (p: Page) => void
}) {
  const p = usePalette(),
    [width, resize] = useState(0)
  const found = query.trim() !== "",
    items = found ? matchingPages(query) : library[page.section]
  const groups = found
    ? groupPages(items, true)
    : page.section === "Components"
      ? [["", items] as const]
      : groupPages(items)
  const columns = width >= 540 ? 3 : width >= 300 ? 2 : 1
  return (
    <View
      onLayout={(event) => resize(event.nativeEvent.layout.width)}
      style={{ gap: 22, width: "100%" }}
    >
      {groups.map(([group, entries]) => (
        <View key={group} style={{ gap: 8 }}>
          {!!group && (
            <Text type="heading" accessibilityRole="header">
              {group}
            </Text>
          )}
          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
            {entries.map((item) => (
              <View
                key={item.section + item.slug}
                style={{
                  width:
                    columns === 3 ? "33.333%" : columns === 2 ? "50%" : "100%",
                  paddingRight: 5,
                  marginVertical: 2,
                }}
              >
                <Action
                  style={{
                    paddingHorizontal: 4,
                    minHeight: Platform.OS === "macos" ? 34 : 44,
                  }}
                  testID={
                    "entry-" + item.section.toLowerCase() + "-" + item.slug
                  }
                  accessibilityLabel={item.title}
                  onPress={() => open(item)}
                >
                  <Text
                    accessible={false}
                    type="body"
                    style={{
                      color: p.foreground,
                      fontWeight: "500",
                      flexShrink: 1,
                    }}
                  >
                    {item.title}
                  </Text>
                </Action>
              </View>
            ))}
          </View>
        </View>
      ))}
      {!items.length && (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>No matches</EmptyTitle>
            <EmptyDescription>
              Try a component, chart, or block name.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </View>
  )
}

function SidebarItem({
  item,
  title = item.title,
  open,
  active,
  testID,
}: {
  item: Page
  title?: string
  open: (p: Page) => void
  active: boolean
  testID: string
}) {
  const p = usePalette()
  return (
    <Action
      testID={testID}
      accessibilityLabel={title}
      accessibilityState={{ selected: active }}
      active={active}
      onPress={() => open(item)}
      style={{
        alignSelf: "flex-start",
        maxWidth: "100%",
        minHeight: Platform.OS === "macos" ? 32 : 44,
        paddingHorizontal: 10,
        paddingVertical: 3,
      }}
    >
      <Text
        accessible={false}
        numberOfLines={2}
        type="label"
        style={{
          fontSize: 13,
          color: p.foreground,
        }}
      >
        {title}
      </Text>
    </Action>
  )
}
function GroupLabel({ children }: { children: string }) {
  const p = usePalette()
  return (
    <Text
      type="label-strong"
      style={{
        fontSize: 13,
        paddingHorizontal: 10,
        marginBottom: 5,
        color: p.foreground,
      }}
    >
      {children}
    </Text>
  )
}

export function Sidebar({
  page,
  open,
  compact,
}: {
  page: Page
  open: (p: Page) => void
  compact: boolean
}) {
  const sidebar = useRef<ScrollView>(null)
  const viewport = useRef(0),
    offset = useRef(0)
  const detail = page.slug !== "/"
  const foundationDocs = page.section === "Foundations"
  const groups = foundationDocs
    ? ([
        ["Getting Started", gettingStarted],
        ["Components", library.Components],
      ] as const)
    : page.section === "Components"
      ? [["Components", library.Components] as const]
      : groupPages(library[page.section])
  const activeRow = useRef<View | null>(null),
    bounds = useRef<View | null>(null)
  // Sidebar clicks keep their scroll position. Direct links reveal their active row.
  React.useEffect(() => {
    if (!detail || !page.slug) {
      sidebar.current?.scrollTo({ y: 0, animated: false })
      return
    }
    const frame = requestAnimationFrame(() => {
      if (!activeRow.current || !bounds.current) return
      activeRow.current.measureLayout(bounds.current, (_x, y, _w, height) => {
        if (
          y < offset.current ||
          y + height > offset.current + viewport.current
        )
          sidebar.current?.scrollTo({
            y: Math.max(0, y - viewport.current / 2 + height / 2),
            animated: false,
          })
      })
    })
    return () => cancelAnimationFrame(frame)
  }, [page, detail])
  return (
    <ScrollFadeView
      showsVerticalScrollIndicator={false}
      ref={sidebar}
      onLayout={(event) => {
        viewport.current = event.nativeEvent.layout.height
      }}
      onScroll={(event) => {
        offset.current = event.nativeEvent.contentOffset.y
      }}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{
        paddingHorizontal: compact ? 14 : 24,
        paddingTop: 20,
        paddingBottom: 26,
      }}
    >
      <View ref={bounds} collapsable={false} style={{ gap: 22 }}>
        {compact && (
          <View>
            <GroupLabel>Browse</GroupLabel>
            {sections.map((section) => (
              <SidebarItem
                key={section}
                item={sectionLanding(section)}
                testID={"section-" + section.toLowerCase()}
                active={page.section === section && page.slug !== "/"}
                open={open}
              />
            ))}
          </View>
        )}
        {(compact || !foundationDocs) && (
          <View>
            <GroupLabel>Quick access</GroupLabel>
            {shortcuts.map((item) => (
              <SidebarItem
                key={item.slug}
                item={item}
                testID={"nav-" + item.slug}
                active={
                  page.slug === item.slug && page.section === item.section
                }
                open={open}
              />
            ))}
          </View>
        )}
        {groups.map(([title, items]) => (
          <View key={title}>
            <GroupLabel>{title}</GroupLabel>
            {items.map((item) => {
              const active =
                item.slug === page.slug && page.section === item.section
              return (
                <View
                  key={item.section + item.slug}
                  collapsable={!active}
                  ref={active ? activeRow : undefined}
                >
                  <SidebarItem
                    item={item}
                    title={
                      title === "Getting Started" && item.slug === "overview"
                        ? "Overview"
                        : title === "Getting Started" && item.slug === "form"
                          ? "Forms"
                          : item.title
                    }
                    active={active}
                    open={open}
                    testID={
                      title === "Getting Started" && item.slug === "form"
                        ? "sidebar-foundations-forms"
                        : "sidebar-" +
                          item.section.toLowerCase() +
                          "-" +
                          item.slug
                    }
                  />
                </View>
              )
            })}
          </View>
        ))}
      </View>
    </ScrollFadeView>
  )
}

export function SectionArrows({
  page,
  open,
}: {
  page: Page
  open: (p: Page) => void
}) {
  const items =
      page.section === "Foundations" ? gettingStarted : library[page.section],
    index = items.findIndex((item) => item.slug === page.slug),
    p = usePalette()
  return (
    <View style={{ flexDirection: "row", gap: 8 }}>
      {([-1, 1] as const).map((dir) => {
        const target = items[index + dir],
          name = dir < 0 ? "Previous" : "Next"
        if (!target) return null
        return (
          <Action
            key={dir}
            testID={"page-" + name.toLowerCase()}
            accessibilityLabel={name + ": " + target.title}
            onPress={() => open(target)}
            style={{
              width: 28,
              minHeight: 28,
              paddingVertical: 0,
              borderColor: p.input,
              paddingHorizontal: 0,
              justifyContent: "center",
              backgroundColor: p.secondary,
            }}
          >
            <Glyph name={dir < 0 ? "ArrowLeft" : "ArrowRight"} size={15} />
          </Action>
        )
      })}
    </View>
  )
}
