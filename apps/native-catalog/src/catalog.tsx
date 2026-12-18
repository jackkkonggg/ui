import {
  useContext,
  useEffect,
  useEffectEvent,
  useReducer,
  useRef,
  useState,
} from "react"
import {
  Action,
  Field,
  FieldLabel,
  Input,
  OverlayHost,
  Text,
  useMotionValue,
  useReducedMotion,
  usePalette,
  VegaAppearanceProvider,
} from "@jackkkonggg/vega-native"
import { radii, type ColorMode } from "@jackkkonggg/vega-tokens"
import AsyncStorage from "@react-native-async-storage/async-storage"
import {
  Animated,
  Appearance,
  DeviceEventEmitter,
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
import Svg, {
  Defs,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from "react-native-svg"

import { ArticleActions } from "./article-actions"
import { ArticleIndex, Contents, useArticleIndex } from "./article-index"
import {
  articleMarkdown,
  installation,
  previewMarkdown,
} from "./article-source"
import {
  researchAttachmentLink,
  ResearchSummaryPreview,
} from "./attachment-preview"
import {
  catalogHistory,
  headerSections,
  articleSections,
  foundationPage,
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
import { Installation, sample } from "./installation"
import { Typography } from "./pilot-pages"
import type { Manager } from "./reference-model"
import { PackageManager, useManager } from "./registry-command"

const appearanceKey = "vega.catalog.appearance"
function HeaderLink({
  section,
  page,
  navigate,
}: {
  section: (typeof headerSections)[number]
  page: Page
  navigate: (target: Page) => void
}) {
  const p = usePalette()
  const target = sectionLanding(section)
  const active = target.section === page.section && target.slug === page.slug
  const label = section === "Foundations" ? "Getting Started" : section
  const [hover, setHover] = useState(false)
  const opacity = useMotionValue(hover ? 1 : 0.8, 150)
  const selection = useMotionValue(Number(active), 150)
  return (
    <Action
      testID={"section-" + section.toLowerCase()}
      focusOnPress
      highlightDuration={150}
      restingBackgroundColor={p.accent.slice(0, 7) + "00"}
      pressFeedback
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
      onPress={() => navigate(target)}
      style={{
        minHeight: 32,
        paddingHorizontal: 10,
        paddingVertical: 0,
        borderRadius: radii.md,
      }}
    >
      <Animated.View
        pointerEvents="none"
        style={{
          ...StyleSheet.absoluteFill,
          backgroundColor: p.muted,
          borderRadius: radii.md - 1,
          opacity: selection,
        }}
      />
      <Animated.View style={{ opacity }}>
        <Text accessible={false} type="label" style={{ fontSize: 12 }}>
          {label}
        </Text>
      </Animated.View>
    </Action>
  )
}

function Brand({ onPress }: { onPress: () => void }) {
  const p = usePalette()
  return (
    <Action
      testID="catalog-home"
      focusOnPress
      accessibilityLabel="Vega Design home"
      onPress={onPress}
      style={{
        paddingHorizontal: 0,
        gap: 10,
        minHeight: 44,
        flexShrink: 1,
        borderWidth: 0,
        backgroundColor: "transparent",
        outlineColor: p.ring,
        outlineOffset: 2,
      }}
    >
      <Svg width={27} height={13} viewBox="0 0 51 24" accessible={false}>
        <G
          fill={p.foreground}
          transform="translate(25.5 12) skewX(-12) translate(-31.75 -32)"
        >
          <Path d="M9 20H22C29 20 33 25 33 32S29 44 22 44H9V29H15V38.5H22C25.5 38.5 27.5 36 27.5 32S25.5 25.5 22 25.5H9Z" />
          <Path d="M54.5 20H38.5A7.3125 7.3125 0 0 0 38.5 34.625H46.5A2.0625 2.0625 0 0 1 46.5 38.75H34.5L30 44H46.5A7.3125 7.3125 0 0 0 46.5 29.375H38.5A2.0625 2.0625 0 0 1 38.5 25.25H54.5Z" />
        </G>
      </Svg>
      <Text
        accessible={false}
        style={{ fontSize: 18, fontWeight: "700", letterSpacing: 3.96 }}
      >
        VEGA
      </Text>
      <View style={{ width: 1, height: 16, backgroundColor: p.border }} />
      <Text
        accessible={false}
        type="body"
        style={{
          color: p["muted-foreground"],
          fontSize: 16,
          fontWeight: "300",
          letterSpacing: 0.64,
        }}
      >
        Design
      </Text>
    </Action>
  )
}
function Content({ page, open }: { page: Page; open: (page: Page) => void }) {
  const index = useContext(ArticleIndex)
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
      if (page.slug === "forms")
        return <ComponentArticle slug="form" guide open={open} />
      if (page.slug === "typography")
        return (
          <Typography
            openRules={() => open(foundationPage("typography-rules"))}
            openFeatures={() => index?.jump("features")}
          />
        )
      return page.slug === "colors" ? <Colors /> : null
  }
}

function pageMarkdown(
  page: Page,
  manager: Manager,
  foundationSlug?: Parameters<typeof foundationMarkdown>[0]
) {
  if (foundationSlug) return foundationMarkdown(foundationSlug)
  if (page.section === "Components") {
    if (page.slug)
      return articleMarkdown(
        page.slug,
        Platform.OS === "macos" ? manager : undefined
      )
    return [
      "# Components",
      indexCopy.Components,
      library.Components.map((item) => "- " + item.title).join("\n"),
    ].join("\n\n")
  }
  const install = page.slug === "installation"
  return [
    "# " + page.title,
    page.description,
    ...articleSections(page).flatMap(({ title, body }, i) => [
      "## " + title,
      body,
      i === 0
        ? "```sh\n" +
          installation.code +
          (install ? "\ncd ios && pod install" : "") +
          "\n```"
        : "",
    ]),
    install ? "```tsx\n" + sample + "\n```" : previewMarkdown("form"),
  ]
    .filter(Boolean)
    .join("\n\n")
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
    wide = Platform.OS === "macos" && width >= 1024
  const Frame = Platform.OS === "ios" ? SafeAreaView : View
  const isHome = page.slug === "/",
    isDetail = !!page.slug && !isHome
  const foundationSlug =
    page.section === "Foundations" && isFoundationArticle(page.slug)
      ? page.slug
      : undefined
  const documentPage =
    (page.section === "Components" && isDetail) ||
    !!foundationSlug ||
    page.slug === "forms"
  const galleryDetail =
    (page.section === "Charts" || page.section === "Blocks") && isDetail
  const exampleDetail = page.section === "Examples" && isDetail
  const foundation =
    page.section === "Foundations" &&
    isDetail &&
    page.slug !== "installation" &&
    page.slug !== "forms" &&
    !foundationSlug
  const overview =
    !isHome &&
    !isDetail &&
    (page.section === "Charts" || page.section === "Blocks")
  const scroll = useRef<ScrollView>(null)
  const reduced = useReducedMotion()
  const viewport = useExampleViewport(scroll, page.section + page.slug)
  const manager = useManager()
  const index = useArticleIndex(page, viewport.reveal)
  const docs =
    !isHome &&
    (page.section === "Components" ||
      (page.section === "Foundations" && page.slug !== "typography"))
  const showIndex = wide && docs && width >= 1280
  const desktopSearch = Platform.OS === "macos" && width >= 640
  const showDirectory = !isHome && !isDetail
  function navigate(next: Page) {
    setSearchOpen(false)
    visit(
      Platform.OS === "macos" &&
        next.section === "Foundations" &&
        next.slug === "colors"
        ? foundationPage("theming")
        : next
    )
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
  // SVG stops replace the alpha channel of their color with stopOpacity.
  const dividerOpacity = parseInt(p.border.slice(7) || "ff", 16) / 255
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
        <View style={{ flex: 1 }}>
          <View
            style={[
              s.header,
              {
                paddingHorizontal: desktopSearch ? 24 : 12,
                height: wide ? 64 : mac ? 56 : 54,
              },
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
            {wide && (
              <View style={{ flexDirection: "row", marginLeft: 8 }}>
                {headerSections.map((section) => (
                  <HeaderLink
                    key={section}
                    section={section}
                    page={page}
                    navigate={navigate}
                  />
                ))}
              </View>
            )}
            <View style={{ flex: 1 }} />
            <Action
              testID={mac ? "catalog-search" : "mobile-search"}
              ref={searchTrigger}
              accessibilityLabel="Search catalog"
              onPress={() => setSearchOpen(true)}
              restingBackgroundColor={
                desktopSearch
                  ? mode === "dark"
                    ? p.card
                    : p.muted
                  : "transparent"
              }
              highlightDuration={150}
              style={
                desktopSearch
                  ? {
                      ...s.search,
                      width:
                        width >= 1536
                          ? 256
                          : wide
                            ? 160
                            : width >= 768
                              ? 192
                              : 144,
                    }
                  : {
                      width: 32,
                      minHeight: 44,
                      paddingHorizontal: 0,
                      justifyContent: "center",
                    }
              }
            >
              <Glyph name="MagnifyingGlass" size={16} />
              {desktopSearch && (
                <Text type="label" accessible={false}>
                  Search
                </Text>
              )}
            </Action>
            {desktopSearch && (
              <Action
                accessibilityLabel="Vega on GitHub"
                onPress={() =>
                  void Linking.openURL("https://github.com/jackkkonggg/ui")
                }
                highlightDuration={150}
                style={{ width: 42, minHeight: 32, justifyContent: "center" }}
              >
                <Svg
                  width={16}
                  height={16}
                  viewBox="0 0 438.549 438.549"
                  accessible={false}
                >
                  <Path
                    fill={p.foreground}
                    d="M409.132 114.573c-19.608-33.596-46.205-60.194-79.798-79.8-33.598-19.607-70.277-29.408-110.063-29.408-39.781 0-76.472 9.804-110.063 29.408-33.596 19.605-60.192 46.204-79.8 79.8C9.803 148.168 0 184.854 0 224.63c0 47.78 13.94 90.745 41.827 128.906 27.884 38.164 63.906 64.572 108.063 79.227 5.14.954 8.945.283 11.419-1.996 2.475-2.282 3.711-5.14 3.711-8.562 0-.571-.049-5.708-.144-15.417a2549.81 2549.81 0 01-.144-25.406l-6.567 1.136c-4.187.767-9.469 1.092-15.846 1-6.374-.089-12.991-.757-19.842-1.999-6.854-1.231-13.229-4.086-19.13-8.559-5.898-4.473-10.085-10.328-12.56-17.556l-2.855-6.57c-1.903-4.374-4.899-9.233-8.992-14.559-4.093-5.331-8.232-8.945-12.419-10.848l-1.999-1.431c-1.332-.951-2.568-2.098-3.711-3.429-1.142-1.331-1.997-2.663-2.568-3.997-.572-1.335-.098-2.43 1.427-3.289 1.525-.859 4.281-1.276 8.28-1.276l5.708.853c3.807.763 8.516 3.042 14.133 6.851 5.614 3.806 10.229 8.754 13.846 14.842 4.38 7.806 9.657 13.754 15.846 17.847 6.184 4.093 12.419 6.136 18.699 6.136 6.28 0 11.704-.476 16.274-1.423 4.565-.952 8.848-2.383 12.847-4.285 1.713-12.758 6.377-22.559 13.988-29.41-10.848-1.14-20.601-2.857-29.264-5.14-8.658-2.286-17.605-5.996-26.835-11.14-9.235-5.137-16.896-11.516-22.985-19.126-6.09-7.614-11.088-17.61-14.987-29.979-3.901-12.374-5.852-26.648-5.852-42.826 0-23.035 7.52-42.637 22.557-58.817-7.044-17.318-6.379-36.732 1.997-58.24 5.52-1.715 13.706-.428 24.554 3.853 10.85 4.283 18.794 7.952 23.84 10.994 5.046 3.041 9.089 5.618 12.135 7.708 17.705-4.947 35.976-7.421 54.818-7.421s37.117 2.474 54.823 7.421l10.849-6.849c7.419-4.57 16.18-8.758 26.262-12.565 10.088-3.805 17.802-4.853 23.134-3.138 8.562 21.509 9.325 40.922 2.279 58.24 15.036 16.18 22.559 35.787 22.559 58.817 0 16.178-1.958 30.497-5.853 42.966-3.9 12.471-8.941 22.457-15.125 29.979-6.191 7.521-13.901 13.85-23.131 18.986-9.232 5.14-18.182 8.85-26.84 11.136-8.662 2.286-18.415 4.004-29.263 5.146 9.894 8.562 14.842 22.077 14.842 40.539v60.237c0 3.422 1.19 6.279 3.572 8.562 2.379 2.279 6.136 2.95 11.276 1.995 44.163-14.653 80.185-41.062 108.068-79.226 27.88-38.161 41.825-81.126 41.825-128.906-.01-39.771-9.818-76.454-29.414-110.049z"
                  />
                </Svg>
              </Action>
            )}
            <View style={{ width: 1, height: 16, backgroundColor: p.border }} />
            <Action
              testID="catalog-theme"
              accessibilityLabel={
                "Switch to " + (mode === "dark" ? "light" : "dark") + " theme"
              }
              onPress={toggleTheme}
              highlightDuration={150}
              style={{
                minHeight: 32,
                width: 32,
                paddingHorizontal: 0,
                justifyContent: "center",
              }}
            >
              <Glyph name="CircleHalf" size={18} />
            </Action>
          </View>
          <ArticleIndex.Provider value={index}>
            <View style={{ flex: 1, flexDirection: "row" }}>
              {wide && docs && (
                <View
                  style={{
                    width: 288,
                    marginTop: 10,
                    marginBottom: 86,
                    overflow: "hidden",
                  }}
                >
                  <Sidebar page={page} open={navigate} compact={false} />
                  <Svg
                    pointerEvents="none"
                    width={1}
                    height="100%"
                    style={{ position: "absolute", right: 0, top: 48 }}
                  >
                    <Defs>
                      <LinearGradient
                        id="divider"
                        x1="0%"
                        x2="0%"
                        y1="0%"
                        y2="100%"
                      >
                        <Stop offset={0} stopColor={p.border} stopOpacity={0} />
                        <Stop
                          offset={0.1}
                          stopColor={p.border}
                          stopOpacity={dividerOpacity}
                        />
                        <Stop
                          offset={0.9}
                          stopColor={p.border}
                          stopOpacity={dividerOpacity}
                        />
                        <Stop offset={1} stopColor={p.border} stopOpacity={0} />
                      </LinearGradient>
                    </Defs>
                    <Rect width={1} height="100%" fill="url(#divider)" />
                  </Svg>
                </View>
              )}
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
                  style={{
                    flex: 1,
                    display: !wide && browse ? "none" : "flex",
                  }}
                >
                  <ExampleViewport.Provider value={viewport}>
                    <ScrollView
                      ref={scroll}
                      onLayout={viewport.refresh}
                      onScroll={(event) => {
                        viewport.onScroll(event)
                        if (showIndex)
                          index.track(
                            event.nativeEvent.layoutMeasurement.height,
                            scroll.current
                          )
                      }}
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
                            : mac && (overview || exampleDetail) && width >= 640
                              ? 40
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
                            <Directory
                              page={page}
                              query={query}
                              open={navigate}
                            />
                          ) : (
                            <GalleryDirectory
                              key={page.section}
                              section={page.section as "Charts" | "Blocks"}
                              open={navigate}
                              browse={(y) =>
                                scroll.current?.scrollTo({
                                  y,
                                  animated: !reduced,
                                })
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
                              ...(mac && docs && { gap: 24 }),
                              ...(foundationSlug && { gap: 24 }),
                            },
                          ]}
                        >
                          {isDetail && (!mac || galleryDetail) && (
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
                                {docs && desktopSearch && (
                                  <ArticleActions
                                    key={page.section + page.slug}
                                    getMarkdown={() =>
                                      pageMarkdown(
                                        page,
                                        manager,
                                        foundationSlug
                                      )
                                    }
                                  />
                                )}
                                {((isDetail && !foundation) ||
                                  (mac && docs)) && (
                                  <SectionArrows page={page} open={navigate} />
                                )}
                              </View>
                              {(showDirectory || documentPage) && (
                                <Text
                                  type="body"
                                  style={{
                                    color: p["muted-foreground"],
                                    maxWidth: desktopSearch ? "80%" : "100%",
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
                          {docs && desktopSearch && (
                            <SectionArrows page={page} open={navigate} labels />
                          )}
                        </View>
                      )}
                      {mac && !docs && (
                        <View
                          style={{
                            marginTop: "auto",
                            paddingTop: 40,
                            alignItems: "center",
                          }}
                        >
                          <Text
                            type="caption"
                            style={{ color: p["muted-foreground"] }}
                          >
                            Vega Design is based on{" "}
                            <Text
                              accessibilityRole="link"
                              style={{ textDecorationLine: "underline" }}
                              onPress={() =>
                                void Linking.openURL("https://ui.shadcn.com")
                              }
                            >
                              shadcn/ui
                            </Text>
                            . View source on{" "}
                            <Text
                              accessibilityRole="link"
                              style={{ textDecorationLine: "underline" }}
                              onPress={() =>
                                void Linking.openURL(
                                  "https://github.com/jackkkonggg/ui"
                                )
                              }
                            >
                              GitHub
                            </Text>
                            .
                          </Text>
                        </View>
                      )}
                    </ScrollView>
                  </ExampleViewport.Provider>
                </View>
              </View>
              {showIndex && <Contents page={page} />}{" "}
            </View>
          </ArticleIndex.Provider>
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
      <PackageManager>
        <CatalogShell mode={mode} toggleTheme={toggle} />
      </PackageManager>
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
