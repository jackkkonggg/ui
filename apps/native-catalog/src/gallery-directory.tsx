import { useState } from "react"
import { Action, Button, Text, usePalette } from "@jackkkonggg/vega-native"
import { ScrollView, View } from "react-native"

import blockNavigation from "./block-navigation.json"
import { library, type Page } from "./catalog-model"
import order from "./chart-order.json"
import { BlockGalleryPage, ChartGalleryPage } from "./galleries"
import { Glyph } from "./galleries/glyph"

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
  const columns = width >= 975 ? 3 : width >= 670 ? 2 : 1
  const gap = 24
  const slots = charts
    ? order[family as keyof typeof order]
    : (family === "Featured"
        ? blockNavigation.featured
        : library.Blocks.filter((page) => page.group === family).map(
            (page) => page.slug
          )
      ).map((id) => ({ id }))
  const description = charts
    ? "Explore interactive charts built with Vega’s native SVG renderer. Browse chart families and inspect individual data points."
    : "Preview Vega layouts and explore complete native pages."
  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{ width: "100%", maxWidth: 1600, gap: 28 }}
    >
      <View
        style={{
          alignItems: "center",
          gap: 8,
          paddingTop: width >= 1024 ? 52 : 24,
          paddingHorizontal: 16,
          paddingBottom: 20,
        }}
      >
        <Text type="page-title" testID="page-title" accessibilityRole="header">
          {section}
        </Text>
        <Text style={{ textAlign: "center", maxWidth: 896 }}>
          {description}
        </Text>
        {charts ? (
          <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
            <Button variant="default" onPress={() => browse(top)}>
              Browse Charts
            </Button>
            <Button
              variant="secondary"
              onPress={() =>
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
                framed
                onPress={() => open(page)}
                style={{ minHeight: 32, paddingVertical: 2 }}
              >
                {page.slug === "settings" ? "Settings" : page.title}
              </Action>
            ))}
          </View>
        )}
      </View>
      <View
        onLayout={(event) => setTop(event.nativeEvent.layout.y)}
        style={{ borderBottomWidth: 1, borderColor: palette.border }}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={{ flexDirection: "row", gap: 10 }}>
            {families.map((item) => (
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
            ))}
          </View>
        </ScrollView>
      </View>
      {width > 0 && (
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            gap,
            alignItems: "flex-start",
          }}
        >
          {slots.map((slot) => {
            const page = library[section].find((p) => p.slug === slot.id)
            if (!page) return null
            const full = !charts || ("fullWidth" in slot && slot.fullWidth)
            return (
              <View
                key={page.slug}
                style={{
                  width: full
                    ? width
                    : Math.floor((width - (columns - 1) * gap) / columns),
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
        </View>
      )}
    </View>
  )
}
