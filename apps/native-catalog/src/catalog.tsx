import { useEffect, useEffectEvent, useReducer, useRef, useState } from "react"
import {
  Action,
  Field,
  FieldLabel,
  Input,
  OverlayHost,
  Text,
  usePalette,
  VegaAppearanceProvider,
} from "@jackkkonggg/vega-native"
import { radii, type ColorMode } from "@jackkkonggg/vega-tokens"
import AsyncStorage from "@react-native-async-storage/async-storage"
import {
  Appearance,
  DeviceEventEmitter,
  Image,
  Keyboard,
  Linking,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native"

import { ArticleActions } from "./article-actions"
import { articleMarkdown } from "./article-source"
import {
  researchAttachmentLink,
  ResearchSummaryPreview,
} from "./attachment-preview"
import {
  catalogHistory,
  home,
  indexOf,
  library,
  sectionLanding,
  type Page,
} from "./catalog-model"
import {
  Directory,
  indexCopy,
  SectionArrows,
  Sidebar,
} from "./catalog-navigation"
import { CatalogSearch } from "./catalog-search"
import { Colors, Example } from "./collections"
import { ComponentArticle } from "./component-article"
import { ExampleFrame } from "./example-frame"
import { ExampleViewport, useExampleViewport } from "./example-viewport"
import {
  FoundationArticle,
  foundationMarkdown,
  isFoundationArticle,
} from "./foundation-article"
import { BlockGalleryPage, ChartGalleryPage } from "./galleries"
import { Glyph } from "./galleries/glyph"
import { GalleryDirectory } from "./gallery-directory"
import { Home } from "./home"
import { Installation } from "./installation"
import { Typography } from "./pilot-pages"

const headerSections = [
  "Foundations",
  "Components",
  "Blocks",
  "Charts",
  "Examples",
] as const
const appearanceKey = "vega.catalog.appearance"
function Brand({ onPress }: { onPress: () => void }) {
  const p = usePalette()
  return (
    <Action
      testID="catalog-home"
      accessibilityLabel="Vega Design home"
      onPress={onPress}
      style={{ paddingHorizontal: 0, gap: 10, minHeight: 44, flexShrink: 1 }}
    >
      <Image
        accessible={false}
        resizeMode="contain"
        source={require("./catalog-wordmark.png")}
        style={{
          width: 96,
          height: 17,
          flexShrink: 1,
          tintColor: p.foreground,
        }}
      />
      <View style={{ width: 1, height: 16, backgroundColor: p.border }} />
      <Text
        accessible={false}
        type="body"
        style={{
          color: p["muted-foreground"],
          fontSize: 15,
          fontWeight: "400",
          letterSpacing: 0.6,
        }}
      >
        Design
      </Text>
    </Action>
  )
}
function Content({ page, open }: { page: Page; open: (page: Page) => void }) {
  switch (page.section) {
    case "Charts":
      return <ChartGalleryPage slug={page.slug} detail />
    case "Blocks":
      return <BlockGalleryPage slug={page.slug} />
    case "Examples":
      return <Example slug={page.slug} />
    case "Components":
      return <ComponentArticle slug={page.slug} open={open} />
    case "Foundations":
      if (isFoundationArticle(page.slug))
        return <FoundationArticle slug={page.slug} open={open} />
      if (page.slug === "installation")
        return (
          <Installation
            openButton={() =>
              open(library.Components.find((p) => p.slug === "button")!)
            }
          />
        )
      if (page.slug === "typography") return <Typography />
      return page.slug === "colors" ? <Colors /> : null
  }
}

function CatalogShell({
  mode,
  toggleTheme,
}: {
  mode: ColorMode
  toggleTheme: () => void
}) {
  const [history, visit] = useReducer(catalogHistory, [home])
  const page = history[history.length - 1]
  const [browse, setBrowse] = useState(false)
  const [query, search] = useState("")
  const searchTrigger = useRef<View>(null),
    [searchOpen, setSearchOpen] = useState(false)
  const p = usePalette(),
    { width } = useWindowDimensions(),
    wide = Platform.OS === "macos" && width >= 840
  const Frame = Platform.OS === "ios" ? SafeAreaView : View
  const isHome = page.slug === "/",
    isDetail = !!page.slug && !isHome
  const foundationSlug =
    page.section === "Foundations" && isFoundationArticle(page.slug)
      ? page.slug
      : undefined
  const documentPage =
    (page.section === "Components" && isDetail) || !!foundationSlug
  const galleryDetail =
    (page.section === "Charts" || page.section === "Blocks") && isDetail
  const exampleDetail = page.section === "Examples" && isDetail
  const foundation =
    page.section === "Foundations" &&
    isDetail &&
    page.slug !== "installation" &&
    !foundationSlug
  const overview =
    !isHome &&
    !isDetail &&
    (page.section === "Charts" || page.section === "Blocks")
  const scroll = useRef<ScrollView>(null)
  const viewport = useExampleViewport(scroll)
  const sidebarWidth = width >= 1100 ? 254 : 216
  const showDirectory = !isHome && !isDetail
  function navigate(next: Page) {
    setSearchOpen(false)
    visit(next)
    setBrowse(false)
    search("")
    Keyboard.dismiss()
  }
  const [linkedPreview, setLinkedPreview] = useState(false)
  const openAttachment = useEffectEvent((url: string | null) => {
    if (url !== researchAttachmentLink) return
    const attachment = library.Components.find(
      (item) => item.slug === "attachment"
    )
    if (attachment) navigate(attachment)
    setSearchOpen(false)
    setLinkedPreview(true)
  })
  useEffect(() => {
    let active = true
    const subscription = Linking.addEventListener("url", ({ url }) =>
      openAttachment(url)
    )
    void Linking.getInitialURL().then((url) => {
      if (active) openAttachment(url)
    })
    return () => {
      active = false
      subscription.remove()
    }
  }, [])
  function back() {
    visit("back")
    search("")
    Keyboard.dismiss()
  }
  const mac = Platform.OS === "macos"
  useEffect(() => {
    if (!mac) return
    const search = DeviceEventEmitter.addListener("vegaCatalogSearch", () =>
      setSearchOpen(true)
    )
    return () => search.remove()
  }, [mac])
  return (
    <Frame style={{ flex: 1, backgroundColor: p.background }}>
      {Platform.OS === "ios" && (
        <StatusBar
          barStyle={mode === "dark" ? "light-content" : "dark-content"}
        />
      )}
      <OverlayHost>
        <View style={{ flex: 1, flexDirection: wide ? "row" : "column" }}>
          <View
            style={
              wide
                ? {
                    width: sidebarWidth,
                    borderRightWidth: StyleSheet.hairlineWidth,
                    borderColor: p.border,
                  }
                : undefined
            }
          >
            <View
              style={[
                s.header,
                { paddingHorizontal: wide ? 16 : 12, height: wide ? 60 : 54 },
              ]}
            >
              <Brand onPress={() => navigate(home)} />
              {!wide && (
                <Action
                  testID="catalog-browse"
                  accessibilityLabel={browse ? "Close" : "Menu"}
                  accessibilityState={{ expanded: browse }}
                  onPress={() => {
                    setBrowse(!browse)
                    search("")
                  }}
                  style={{ minHeight: 44, paddingHorizontal: 4, gap: 4 }}
                >
                  <Glyph name={browse ? "X" : "List"} size={18} />
                  {width >= 360 && (
                    <Text accessible={false} type="label">
                      {browse ? "Close" : "Menu"}
                    </Text>
                  )}
                </Action>
              )}
              <View style={{ flex: 1 }} />
              {!wide && (
                <Action
                  testID={mac ? "catalog-search" : "mobile-search"}
                  ref={searchTrigger}
                  accessibilityLabel="Search catalog"
                  onPress={() => setSearchOpen(true)}
                  style={{
                    width: 32,
                    minHeight: 44,
                    paddingHorizontal: 0,
                    justifyContent: "center",
                  }}
                >
                  <Glyph name="MagnifyingGlass" size={17} />
                </Action>
              )}
              {!wide && (
                <View
                  style={{ width: 1, height: 16, backgroundColor: p.border }}
                />
              )}
              <Action
                testID="catalog-theme"
                accessibilityLabel={
                  "Switch to " + (mode === "dark" ? "light" : "dark") + " theme"
                }
                onPress={toggleTheme}
                style={{
                  minHeight: 36,
                  width: 32,
                  paddingHorizontal: 0,
                  justifyContent: "center",
                }}
              >
                <Glyph name="CircleHalf" size={18} />
              </Action>
            </View>
            {wide && (
              <>
                <View
                  style={{
                    paddingHorizontal: 14,
                    gap: 4,
                    paddingBottom: 12,
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderColor: p.border,
                  }}
                >
                  <Action
                    testID="catalog-search"
                    ref={searchTrigger}
                    accessibilityLabel="Search catalog"
                    onPress={() => setSearchOpen(true)}
                    style={{
                      ...s.search,
                      backgroundColor: p.card,
                      marginBottom: 8,
                      borderWidth: 1,
                      borderColor: p.border,
                    }}
                  >
                    <Glyph name="MagnifyingGlass" size={16} />
                    <Text accessible={false} type="label" style={{ flex: 1 }}>
                      Search
                    </Text>
                    <Text
                      accessible={false}
                      type="caption"
                      style={{ color: p["muted-foreground"] }}
                    >
                      ⌘K
                    </Text>
                  </Action>
                  {headerSections.map((section) => {
                    const active = !isHome && section === page.section
                    return (
                      <Action
                        key={section}
                        testID={"section-" + section.toLowerCase()}
                        active={active}
                        accessibilityLabel={
                          section === "Foundations"
                            ? "Getting Started"
                            : section
                        }
                        accessibilityState={{ selected: active }}
                        onPress={() => navigate(sectionLanding(section))}
                        style={{
                          minHeight: 32,
                          paddingHorizontal: 10,
                          paddingVertical: 3,
                        }}
                      >
                        <Text
                          accessible={false}
                          type="label"
                          style={{
                            fontSize: 13,
                            fontWeight: "500",
                            color: active
                              ? p.foreground
                              : p["muted-foreground"],
                          }}
                        >
                          {section === "Foundations"
                            ? "Getting Started"
                            : section}
                        </Text>
                      </Action>
                    )
                  })}
                </View>
                <View style={{ flex: 1 }}>
                  <Sidebar page={page} open={navigate} compact={false} />
                </View>
                <Action
                  accessibilityLabel="Vega on GitHub"
                  onPress={() => {
                    void Linking.openURL("https://github.com/jackkkonggg/ui")
                  }}
                  style={{ minHeight: 40, margin: 10, gap: 8 }}
                >
                  <Glyph
                    name="GithubLogo"
                    size={17}
                    color={p["muted-foreground"]}
                  />
                  <Text type="label" style={{ color: p["muted-foreground"] }}>
                    GitHub
                  </Text>
                </Action>
              </>
            )}
          </View>
          {searchOpen && (
            <CatalogSearch
              close={() => setSearchOpen(false)}
              open={navigate}
              trigger={searchTrigger}
            />
          )}
          <View style={{ flex: 1 }}>
            {!wide && browse && (
              <View style={{ flex: 1 }}>
                <Sidebar page={page} open={navigate} compact />
              </View>
            )}
            <View
              style={{ flex: 1, display: !wide && browse ? "none" : "flex" }}
            >
              <ExampleViewport.Provider value={viewport}>
                <ScrollView
                  ref={scroll}
                  onLayout={viewport.refresh}
                  onScroll={viewport.onScroll}
                  onContentSizeChange={viewport.refresh}
                  scrollEventThrottle={64}
                  testID={
                    "route-" + page.section.toLowerCase() + "-" + page.slug
                  }
                  key={page.section + page.slug}
                  keyboardShouldPersistTaps="handled"
                  style={{ flex: 1 }}
                  contentContainerStyle={[
                    s.scroll,
                    {
                      paddingHorizontal: isHome
                        ? 0
                        : wide
                          ? exampleDetail
                            ? 40
                            : foundation
                              ? 32
                              : 24
                          : 16,
                      paddingTop:
                        isHome || overview
                          ? 0
                          : exampleDetail || galleryDetail
                            ? 24
                            : wide
                              ? 48
                              : 24,
                    },
                  ]}
                >
                  {isHome ? (
                    <Home
                      onComponents={() => navigate(indexOf("Components"))}
                      onGetStarted={() =>
                        navigate(sectionLanding("Foundations"))
                      }
                    />
                  ) : exampleDetail ? (
                    <ExampleFrame page={page} open={navigate}>
                      <Content page={page} open={navigate} />
                    </ExampleFrame>
                  ) : overview ? (
                    <View style={{ width: "100%", maxWidth: 1600 }}>
                      {!mac && (
                        <Field>
                          <FieldLabel>Search catalog</FieldLabel>
                          <Input
                            testID="catalog-search"
                            value={query}
                            onValueChange={search}
                            placeholder="Search"
                          />
                        </Field>
                      )}
                      {!mac && query.trim() ? (
                        <Directory page={page} query={query} open={navigate} />
                      ) : (
                        <GalleryDirectory
                          key={page.section}
                          section={page.section as "Charts" | "Blocks"}
                          open={navigate}
                          browse={(y) =>
                            scroll.current?.scrollTo({ y, animated: true })
                          }
                        />
                      )}
                    </View>
                  ) : (
                    <View
                      style={[
                        s.article,
                        {
                          maxWidth: galleryDetail
                            ? 1536
                            : foundation
                              ? 1088
                              : 640,
                          ...(galleryDetail && { gap: 16 }),
                          ...(foundation && { gap: 8 }),
                          ...(foundationSlug && { gap: 24 }),
                        },
                      ]}
                    >
                      {isDetail && (!wide || galleryDetail) && (
                        <View style={s.breadcrumb}>
                          <Action
                            accessibilityLabel="Back to catalog"
                            testID="catalog-back"
                            onPress={back}
                            style={s.back}
                          >
                            <Glyph name="ArrowLeft" size={14} />
                          </Action>
                          <Action
                            accessibilityLabel={"Browse " + page.section}
                            onPress={() => navigate(indexOf(page.section))}
                            style={{ minHeight: 28, paddingHorizontal: 4 }}
                          >
                            <Text
                              accessible={false}
                              type="label"
                              style={{ color: p["muted-foreground"] }}
                            >
                              {page.section}
                            </Text>
                          </Action>
                          <Glyph
                            name="CaretRight"
                            size={12}
                            color={p["muted-foreground"]}
                          />
                          <Text
                            type="label"
                            testID={
                              page.section === "Blocks"
                                ? "page-title"
                                : undefined
                            }
                          >
                            {page.title}
                          </Text>
                          {galleryDetail && <View style={{ flex: 1 }} />}
                          {wide && galleryDetail && (
                            <SectionArrows page={page} open={navigate} />
                          )}
                        </View>
                      )}
                      {!galleryDetail && (
                        <View style={{ gap: 8 }}>
                          <View style={s.titleRow}>
                            <View style={{ flex: 1 }}>
                              <Text
                                type="page-title"
                                accessibilityRole="header"
                                testID="page-title"
                              >
                                {page.title}
                              </Text>
                            </View>
                            {documentPage &&
                              wide &&
                              width - sidebarWidth >= 760 && (
                                <ArticleActions
                                  key={page.section + page.slug}
                                  getMarkdown={() =>
                                    foundationSlug
                                      ? foundationMarkdown(foundationSlug)
                                      : articleMarkdown(page.slug)
                                  }
                                />
                              )}
                            {isDetail && !foundation && (
                              <SectionArrows page={page} open={navigate} />
                            )}
                          </View>
                          {(showDirectory || documentPage) && (
                            <Text
                              type="body"
                              style={{
                                color: p["muted-foreground"],
                                maxWidth: wide ? "80%" : "100%",
                              }}
                            >
                              {showDirectory
                                ? indexCopy[page.section]
                                : page.description}
                            </Text>
                          )}
                        </View>
                      )}
                      {showDirectory ? (
                        <>
                          {!mac && (
                            <Field>
                              <FieldLabel>Search catalog</FieldLabel>
                              <Input
                                testID="catalog-search"
                                value={query}
                                onValueChange={search}
                                autoCorrect={false}
                                autoCapitalize="none"
                                returnKeyType="search"
                                placeholder="Components, charts, blocks…"
                              />
                            </Field>
                          )}
                          <Directory
                            page={page}
                            query={query}
                            open={navigate}
                          />
                        </>
                      ) : (
                        <Content page={page} open={navigate} />
                      )}
                    </View>
                  )}
                </ScrollView>
              </ExampleViewport.Provider>
            </View>
          </View>
        </View>
        {linkedPreview && (
          <ResearchSummaryPreview
            returnFocus={searchTrigger}
            onDismiss={() => setLinkedPreview(false)}
          />
        )}
      </OverlayHost>
    </Frame>
  )
}

export default function Catalog() {
  const [mode, setMode] = useState<ColorMode>("dark"),
    changed = useRef(false)
  useEffect(() => {
    let mounted = true
    AsyncStorage.getItem(appearanceKey)
      .then((value) => {
        if (
          mounted &&
          !changed.current &&
          (value === "dark" || value === "light")
        )
          setMode(value)
      })
      .catch(() => {})
    return () => {
      mounted = false
    }
  }, [])
  useEffect(() => {
    Appearance.setColorScheme(mode)
  }, [mode])
  const toggle = () => {
    changed.current = true
    const next = mode === "dark" ? "light" : "dark"
    setMode(next)
    AsyncStorage.setItem(appearanceKey, next).catch(() => {})
  }
  return (
    <VegaAppearanceProvider value={mode}>
      <CatalogShell mode={mode} toggleTheme={toggle} />
    </VegaAppearanceProvider>
  )
}

const s = StyleSheet.create({
  header: {
    flexDirection: "row",
    height: 54,
    alignItems: "center",
    gap: 8,
  },
  search: {
    height: 32,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 9,
    borderWidth: 0,
    minHeight: 32,
    paddingVertical: 0,
    borderRadius: radii.md,
  },
  scroll: {
    alignItems: "center",
    paddingTop: 32,
    paddingHorizontal: 32,
    paddingBottom: 42,
    flexGrow: 1,
  },
  article: { width: "100%", maxWidth: 640, gap: 40 },
  titleRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  breadcrumb: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    flexWrap: "wrap",
  },
  back: {
    minHeight: 28,
    width: 28,
    justifyContent: "center",
    paddingHorizontal: 0,
  },
})
