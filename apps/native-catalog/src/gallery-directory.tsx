import { useState } from "react"
import { Action, Button, Text, usePalette } from "@jackkkonggg/vega-native"
import { Platform, ScrollView, View, useWindowDimensions } from "react-native"

import blockNavigation from "./block-navigation.json"
import { CatalogLink } from "./catalog-link"
import { library, type Page } from "./catalog-model"
import order from "./chart-order.json"
import { BlockGalleryPage, ChartGalleryPage } from "./galleries"
import { Glyph } from "./galleries/glyph"
import { BlockViewer, ChartViewer } from "./gallery-viewer"

const mac = Platform.OS === "macos"

type Collection = "Charts" | "Blocks"

export function GalleryDirectory({
  section,
  open,
  browse,
}: {
  section: Collection
  open: (page: Page) => void
  browse: (y: number) => void
}) {
  const charts = section === "Charts"
  const families = charts
    ? Object.keys(order)
    : ["Featured", ...blockNavigation.categories]
  const [family, setFamily] = useState(families[0])
  const [width, setWidth] = useState(0)
  const [top, setTop] = useState(0)
  const palette = usePalette()
  const { width: screen } = useWindowDimensions()
  const pad = screen >= 1024 ? 80 : screen >= 768 ? 64 : 32
  const columns = mac
    ? screen >= 1024
      ? 3
      : screen >= 768
        ? 2
        : 1
    : width >= 975
      ? 3
      : width >= 670
        ? 2
        : 1
  const gap = mac
    ? charts
      ? screen >= 1280 || screen < 768
        ? 40
        : 24
      : screen >= 768
        ? 96
        : 48
    : 24
  function chooseFamily(item: string) {
    setFamily(item)
    requestAnimationFrame(() => browse(Math.max(0, top - 32)))
  }
  const slots = charts
    ? order[family as keyof typeof order]
    : (family === "Featured"
        ? blockNavigation.featured
        : library.Blocks.filter((page) => page.group === family).map(
            (page) => page.slug
          )
      ).map((id) => ({ id }))
  const description = mac
    ? charts
      ? "A collection of ready-to-use chart components built with Recharts.\nFrom basic charts to rich data displays, copy and paste into your apps."
      : "Preview Vega layouts, inspect their source, and install a complete page from the registry."
    : charts
      ? "Explore interactive charts built with Vega’s native SVG renderer. Browse chart families and inspect individual data points."
      : "Preview Vega layouts and explore complete native pages."
  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{ width: "100%", maxWidth: 1600, gap: mac ? 0 : 28 }}
    >
      <View
        style={{
          alignItems: "center",
          gap: mac && screen >= 1280 ? 16 : 8,
          paddingTop: mac ? pad : width >= 1024 ? 52 : 24,
          paddingHorizontal: 16,
          paddingBottom: mac ? pad : 20,
        }}
      >
        <Text type="page-title" testID="page-title" accessibilityRole="header">
          {section}
        </Text>
        <Text
          type="body"
          style={{ textAlign: "center", maxWidth: mac && charts ? 600 : 896 }}
        >
          {description}
        </Text>
        {charts ? (
          <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
            <Button
              variant="default"
              onClick={() => browse(mac ? Math.max(0, top - 32) : top)}
            >
              Browse Charts
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                open(library.Components.find((p) => p.slug === "chart")!)
              }
            >
              Documentation
            </Button>
          </View>
        ) : (
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: 4,
            }}
          >
            {library.Examples.map((page) => (
              <Action
                key={page.slug}
                framed={!mac}
                onPress={() => open(page)}
                style={{
                  minHeight: 32,
                  paddingVertical: 2,
                  paddingHorizontal: mac ? 11 : 10,
                }}
              >
                <Text
                  accessible={false}
                  type="label"
                  style={mac ? { fontSize: 12, fontWeight: "500" } : undefined}
                >
                  {page.slug === "settings" ? "Settings" : page.title}
                </Text>
              </Action>
            ))}
          </View>
        )}
      </View>
      <View
        onLayout={(event) => setTop(event.nativeEvent.layout.y)}
        style={
          mac
            ? { paddingVertical: 13 }
            : { borderBottomWidth: 1, borderColor: palette.border }
        }
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View
            style={{
              flexDirection: "row",
              gap: mac ? 0 : 10,
              paddingVertical: mac ? 3 : 0,
            }}
          >
            {families.map((item) =>
              mac ? (
                <CatalogLink
                  variant="gallery"
                  key={item}
                  id={"family-" + item.toLowerCase()}
                  selected={item === family}
                  label={
                    charts
                      ? item === "tooltip"
                        ? "Tooltips"
                        : item[0].toUpperCase() + item.slice(1) + " Charts"
                      : item
                  }
                  choose={() => chooseFamily(item)}
                />
              ) : (
                <Action
                  key={item}
                  testID={"family-" + item.toLowerCase()}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: item === family }}
                  onPress={() => setFamily(item)}
                  style={{
                    borderWidth: 0,
                    borderBottomWidth: 2,
                    borderRadius: 0,
                    borderColor:
                      item === family ? palette.foreground : "transparent",
                    paddingHorizontal: 8,
                  }}
                >
                  <Text
                    accessible={false}
                    type="label"
                    style={{
                      color:
                        item === family
                          ? palette.foreground
                          : palette["muted-foreground"],
                    }}
                  >
                    {item[0].toUpperCase() + item.slice(1)}
                  </Text>
                </Action>
              )
            )}
          </View>
        </ScrollView>
      </View>
      {width > 0 && (
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            gap,
            paddingTop: mac && !charts && screen >= 768 ? 48 : 0,
            alignItems: "flex-start",
          }}
        >
          {slots.map((slot) => {
            const page = library[section].find((p) => p.slug === slot.id)
            if (!page) return null
            const full = !charts || ("fullWidth" in slot && slot.fullWidth)
            const itemWidth = full
              ? width
              : Math.floor((width - (columns - 1) * gap) / columns)
            if (mac)
              return (
                <View key={page.slug} style={{ width: itemWidth }}>
                  {charts ? (
                    <ChartViewer page={page} open={open} />
                  ) : (
                    <BlockViewer page={page} open={open} />
                  )}
                </View>
              )
            return (
              <View
                key={page.slug}
                style={{
                  width: itemWidth,
                  gap: 8,
                }}
              >
                <Action
                  testID={"entry-" + section.toLowerCase() + "-" + page.slug}
                  accessibilityLabel={"Open " + page.title}
                  onPress={() => open(page)}
                  style={{
                    alignSelf: charts ? "flex-end" : "flex-start",
                    gap: 6,
                  }}
                >
                  <Text accessible={false} type="label">
                    {page.title}
                  </Text>
                  <Glyph name="ArrowRight" size={14} />
                </Action>
                {charts ? (
                  <ChartGalleryPage slug={page.slug} />
                ) : (
                  <View
                    style={{
                      borderColor: palette.border,
                      borderWidth: 1,
                      borderRadius: 8,
                      padding: width >= 670 ? 28 : 12,
                    }}
                  >
                    <BlockGalleryPage slug={page.slug} />
                  </View>
                )}
              </View>
            )
          })}
          {mac && !charts && family === "Featured" && (
            <View
              style={{
                width: "100%",
                alignItems: "center",
                paddingVertical: 24,
              }}
            >
              <Button variant="outline" onClick={() => chooseFamily("Sidebar")}>
                Browse more blocks
              </Button>
            </View>
          )}
        </View>
      )}
    </View>
  )
}
