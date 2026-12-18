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
import { radii } from "@jackkkonggg/vega-tokens"
import { Platform, ScrollView, View, useWindowDimensions } from "react-native"

import {
  indexOf,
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
  const screen = useWindowDimensions().width
  const spaced = mac && page.section === "Components" && !found
  const [hover, setHover] = useState("")
  const gap = screen >= 1280 ? 80 : screen >= 1024 ? 64 : 32
  const columns = spaced
    ? screen >= 768
      ? 3
      : 2
    : width >= 540
      ? 3
      : width >= 300
        ? 2
        : 1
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
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              ...(spaced && {
                columnGap: gap,
                rowGap: screen >= 1024 ? 24 : 16,
              }),
            }}
          >
            {entries.map((item) => (
              <View
                key={item.section + item.slug}
                style={{
                  width: spaced
                    ? Math.max(
                        0,
                        Math.floor((width - gap * (columns - 1)) / columns)
                      )
                    : columns === 3
                      ? "33.333%"
                      : columns === 2
                        ? "50%"
                        : "100%",
                  paddingRight: 5,
                  marginVertical: spaced ? 0 : 2,
                }}
              >
                <Action
                  onHoverIn={() => setHover(item.slug)}
                  onHoverOut={() => setHover("")}
                  style={{
                    paddingHorizontal: spaced ? 0 : 4,
                    ...(spaced && {
                      borderWidth: 0,
                      backgroundColor: "transparent",
                    }),
                    minHeight: spaced ? 24 : mac ? 34 : 44,
                    paddingVertical: mac ? 0 : 5,
                  }}
                  testID={
                    (mac ? "directory-" : "entry-") +
                    item.section.toLowerCase() +
                    "-" +
                    item.slug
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
                      ...(spaced && {
                        fontSize: 16,
                        lineHeight: 24,
                        textDecorationLine:
                          hover === item.slug ? "underline" : "none",
                      }),
                      flexShrink: 1,
                    }}
                  >
                    {item.title}
                  </Text>
                  {mac && item.isNew && (
                    <View
                      accessibilityLabel="New"
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: 4,
                        backgroundColor: "#2563eb",
                      }}
                    />
                  )}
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

const mac = Platform.OS === "macos"
const docsLinks = gettingStarted.filter((item) => item.slug !== "colors")

function SidebarItem({
  ref,
  item,
  title = item.title,
  open,
  active,
  testID,
}: {
  ref?: React.Ref<View>
  item: Page
  title?: string
  open: (p: Page) => void
  active: boolean
  testID: string
}) {
  const p = usePalette()
  return (
    <Action
      ref={ref}
      testID={testID}
      hitSlop={mac ? { top: 3, bottom: 3 } : undefined}
      highlightDuration={mac ? 0 : undefined}
      focusOnPress={mac}
      accessibilityLabel={title}
      accessibilityState={{ selected: active }}
      active={active}
      onPress={() => open(item)}
      style={{
        alignSelf: "flex-start",
        maxWidth: "100%",
        minHeight: mac ? 30 : 44,
        paddingHorizontal: mac ? 8 : 10,
        paddingVertical: 3,
        ...(mac && {
          borderRadius: radii.md,
          borderColor: active ? p.accent : "transparent",
          outlineColor: p["sidebar-ring"],
        }),
      }}
    >
      <Text
        accessible={false}
        numberOfLines={2}
        type="label"
        style={{
          ...(mac
            ? { fontSize: 12.8, lineHeight: (12.8 * 10) / 7, top: -0.5 }
            : { fontSize: 13 }),
          color: p.foreground,
        }}
      >
        {title}
      </Text>
    </Action>
  )
}
function SidebarGroup({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  const p = usePalette()
  return (
    <View>
      <View style={mac && { minHeight: 32, justifyContent: "center" }}>
        <Text
          type={mac ? "label" : "label-strong"}
          style={
            mac
              ? {
                  fontSize: 12,
                  lineHeight: 16,
                  paddingHorizontal: 8,
                  color: p["muted-foreground"],
                }
              : {
                  fontSize: 13,
                  paddingHorizontal: 10,
                  marginBottom: 5,
                  color: p.foreground,
                }
          }
        >
          {title}
        </Text>
      </View>
      <View style={{ gap: mac ? 2 : 0 }}>{children}</View>
    </View>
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
  const desktop = mac && !compact
  const docs =
    page.section === "Foundations" ||
    (desktop && page.section === "Components" && detail)
  const groups = docs
    ? ([
        [
          "Getting Started",
          desktop && page.slug !== "colors" ? docsLinks : gettingStarted,
        ],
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
        paddingHorizontal: compact ? 14 : 26,
        paddingBottom: 26,
      }}
    >
      <View
        ref={bounds}
        collapsable={false}
        style={{ paddingTop: desktop ? 46 : 20, gap: mac ? 24 : 22 }}
      >
        {compact && (
          <SidebarGroup title="Browse">
            {sections.map((section) => (
              <SidebarItem
                key={section}
                item={sectionLanding(section)}
                testID={"section-" + section.toLowerCase()}
                active={page.section === section && page.slug !== "/"}
                open={open}
              />
            ))}
          </SidebarGroup>
        )}
        {(compact || !docs) && (
          <SidebarGroup title="Quick access">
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
          </SidebarGroup>
        )}
        {groups.map(([title, items]) => (
          <SidebarGroup key={title} title={title}>
            {items.map((item) => {
              const active =
                item.slug === page.slug && page.section === item.section
              return (
                <SidebarItem
                  key={item.section + item.slug}
                  ref={active ? activeRow : undefined}
                  item={item}
                  title={
                    title === "Getting Started" && item.slug === "overview"
                      ? "Overview"
                      : item.title
                  }
                  active={active}
                  open={open}
                  testID={
                    "sidebar-" + item.section.toLowerCase() + "-" + item.slug
                  }
                />
              )
            })}
          </SidebarGroup>
        ))}
      </View>
    </ScrollFadeView>
  )
}

export function SectionArrows({
  page,
  open,
  labels = false,
}: {
  labels?: boolean
  page: Page
  open: (p: Page) => void
}) {
  const items =
      mac && (page.section === "Foundations" || page.section === "Components")
        ? [...docsLinks, indexOf("Components"), ...library.Components]
        : page.section === "Foundations"
          ? gettingStarted
          : library[page.section],
    index = items.findIndex(
      (item) => item.slug === page.slug && item.section === page.section
    ),
    p = usePalette()
  return (
    <View
      style={{ flexDirection: "row", gap: 8, ...(labels && { marginTop: 40 }) }}
    >
      {([-1, 1] as const).map((dir) => {
        const target = items[index + dir],
          name = dir < 0 ? "Previous" : "Next"
        if (!target) return null
        return (
          <Action
            key={dir}
            testID={(labels ? "bottom-" : "page-") + name.toLowerCase()}
            restingBackgroundColor={p.secondary}
            highlightDuration={150}
            accessibilityLabel={name + ": " + target.title}
            onPress={() => open(target)}
            style={{
              width: labels ? undefined : 28,
              marginLeft: labels && dir > 0 ? "auto" : undefined,
              minHeight: 28,
              paddingVertical: 0,
              borderColor: p.input,
              paddingHorizontal: labels ? 10 : 0,
              justifyContent: "center",
            }}
          >
            {labels && dir > 0 && <Text type="label">{target.title}</Text>}
            <Glyph name={dir < 0 ? "ArrowLeft" : "ArrowRight"} size={15} />
            {labels && dir < 0 && <Text type="label">{target.title}</Text>}
          </Action>
        )
      })}
    </View>
  )
}
