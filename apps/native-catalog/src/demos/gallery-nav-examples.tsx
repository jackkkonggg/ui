import React, { useEffect, useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { Image, ScrollView, useWindowDimensions, View } from "react-native"

import { home, indexOf } from "../catalog-model"
import { ExampleNavigation } from "../example-navigation"
import { useArticleTop } from "../example-viewport"
import { Glyph } from "../galleries/glyph"
import { DemoFrame, DemoRow, Hint } from "./layout"

const crumbButton = {
  minHeight: 24,
  paddingHorizontal: 0,
  paddingVertical: 0,
  borderWidth: 0,
}
function Crumbs({
  kind,
}: {
  kind: "basic" | "separator" | "dropdown" | "ellipsis" | "link"
}) {
  const p = V.usePalette(),
    navigate = React.useContext(ExampleNavigation),
    goTop = useArticleTop()
  const separator =
    kind === "separator" || kind === "dropdown" ? (
      <View
        style={{
          width: 3,
          height: 3,
          borderRadius: 2,
          backgroundColor: p["muted-foreground"],
        }}
      />
    ) : (
      <Glyph name="CaretRight" size={14} color={p["muted-foreground"]} />
    )
  const link = (title: string) => (
    <V.Action
      accessibilityRole="link"
      accessibilityLabel={title}
      onPress={
        kind === "basic" || kind === "link"
          ? goTop
          : () => navigate?.(title === "Home" ? home : indexOf("Components"))
      }
      style={crumbButton}
    >
      <V.Text
        accessible={false}
        type="body-sm"
        style={{ color: p["muted-foreground"] }}
      >
        {title}
      </V.Text>
    </V.Action>
  )
  return (
    <DemoRow gap={10}>
      {link("Home")}
      {separator}
      {kind === "ellipsis" && (
        <>
          <Glyph name="DotsThree" size={16} />
          {separator}
        </>
      )}
      {kind === "dropdown" ? (
        <V.DropdownMenu>
          <V.DropdownMenuTrigger aria-label="Components" style={crumbButton}>
            {
              <>
                <V.Text type="label">Components</V.Text>
                <Glyph name="CaretDown" size={14} />
              </>
            }
          </V.DropdownMenuTrigger>
          <V.DropdownMenuContent>
            {["Documentation", "Themes", "GitHub"].map((label) => (
              <V.DropdownMenuItem key={label}>{label}</V.DropdownMenuItem>
            ))}
          </V.DropdownMenuContent>
        </V.DropdownMenu>
      ) : (
        link("Components")
      )}
      {separator}
      <V.Text type="body-sm">Breadcrumb</V.Text>
    </DemoRow>
  )
}
function PageNumbers() {
  const [current, setCurrent] = useState(2)
  return (
    <DemoRow gap={4}>
      {[1, 2, 3, 4, 5].map((page) => (
        <V.Action
          key={page}
          accessibilityRole="link"
          accessibilityState={{ selected: current === page }}
          accessibilityLabel={"Page " + page}
          framed={current === page}
          style={{ width: 36, minHeight: 36, justifyContent: "center" }}
          onPress={() => setCurrent(page)}
        >
          {String(page)}
        </V.Action>
      ))}
    </DemoRow>
  )
}
function PageSize() {
  const [size, setSize] = useState("25"),
    [page, setPage] = useState(1)
  const showLabels = useWindowDimensions().width >= 640
  return (
    <DemoRow gap={16}>
      <V.Text type="label">Rows per page</V.Text>
      <View style={{ width: 80 }}>
        <V.Select
          value={size}
          onValueChange={(value) => {
            setSize(value)
            setPage(1)
          }}
        >
          <V.SelectTrigger aria-label="Rows per page">
            <V.SelectValue />
          </V.SelectTrigger>
          <V.SelectContent>
            {["10", "25", "50", "100"]
              .map((value) => ({
                value,
                label: value,
              }))
              .map((option) => (
                <V.SelectItem key={option.value} value={option.value}>
                  {option.label}
                </V.SelectItem>
              ))}
          </V.SelectContent>
        </V.Select>
      </View>
      <DemoRow gap={4}>
        <V.Button
          {...(showLabels
            ? {
                children: "Previous",
                startIcon: <Glyph name="CaretLeft" size={16} />,
              }
            : { size: "icon" as const, icon: "caret-left" as const })}
          variant="ghost"
          accessibilityValue={{ text: "Page " + page }}
          aria-label="Previous page"
          onClick={() => setPage((n) => Math.max(1, n - 1))}
        />
        <V.Button
          {...(showLabels
            ? {
                children: "Next",
                endIcon: <Glyph name="CaretRight" size={16} />,
              }
            : { size: "icon" as const, icon: "caret-right" as const })}
          variant="ghost"
          accessibilityValue={{ text: "Page " + page }}
          aria-label="Next page"
          onClick={() => setPage((n) => n + 1)}
        />
      </DemoRow>
    </DemoRow>
  )
}
function SplitPanels({ vertical = false }: { vertical?: boolean }) {
  const center = (label: string) => (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <V.Text type="label-strong">{label}</V.Text>
    </View>
  )
  return (
    <DemoFrame width={384}>
      <V.ResizablePanelGroup
        orientation={vertical ? "vertical" : "horizontal"}
        style={{ height: 200 }}
      >
        <V.ResizablePanel defaultSize={25}>
          {center(vertical ? "Header" : "Sidebar")}
        </V.ResizablePanel>
        <V.ResizableHandle withHandle={!vertical} />
        <V.ResizablePanel defaultSize={75}>
          {center("Content")}
        </V.ResizablePanel>
      </V.ResizablePanelGroup>
    </DemoFrame>
  )
}
function ProductDetails() {
  const radii = V.useControlRadii()
  const p = V.usePalette(),
    [open, set] = useState(false)
  return (
    <DemoFrame width={384}>
      <V.Card style={{ padding: 24 }}>
        <View
          style={{
            borderRadius: radii.md,
            backgroundColor: open ? p.muted : "transparent",
          }}
        >
          <V.Action
            onPress={() => set(!open)}
            accessibilityState={{ expanded: open }}
            accessibilityLabel="Product details"
            style={{ justifyContent: "space-between" }}
          >
            <V.Text type="label">Product details</V.Text>
            <V.MorphIcon name="chevron" active={open} />
          </V.Action>
          <V.DisclosurePanel open={open}>
            <View style={{ padding: 10, paddingTop: 0, gap: 8 }}>
              <V.Text type="body-sm">
                This panel can be expanded or collapsed to reveal additional
                content.
              </V.Text>
              <V.Button size="xs">Learn More</V.Button>
            </View>
          </V.DisclosurePanel>
        </View>
      </V.Card>
    </DemoFrame>
  )
}
function RadiusSettings() {
  const [open, set] = useState(false),
    [values, update] = useState(["0", "0", "0", "0"])
  function fields(start: number) {
    return (
      <View style={{ flexDirection: "row", gap: 8 }}>
        {["X", "Y"].map((axis, i) => (
          <View key={axis} style={{ flex: 1, minWidth: 0 }}>
            <V.Input
              aria-label={"Radius " + axis}
              value={values[start + i]}
              keyboardType="numeric"
              onValueChange={(value) =>
                update((v) => v.map((x, j) => (j === start + i ? value : x)))
              }
            />
          </View>
        ))}
      </View>
    )
  }
  return (
    <DemoFrame width={320}>
      <V.Card style={{ gap: 16, padding: 16 }}>
        <View style={{ gap: 4 }}>
          <V.Text type="label-strong">Radius</V.Text>
          <Hint>Set the corner radius of the element.</Hint>
        </View>
        <View
          style={{ flexDirection: "row", alignItems: "flex-start", gap: 8 }}
        >
          <View style={{ flex: 1, gap: 8 }}>
            {fields(0)}
            <V.DisclosurePanel open={open}>{fields(2)}</V.DisclosurePanel>
          </View>
          <V.Button
            variant="outline"
            size="icon"
            aria-label="Additional radius settings"
            accessibilityState={{ expanded: open }}
            onClick={() => set(!open)}
          >
            <V.MorphIcon name="plus-minus" active={open} />
          </V.Button>
        </View>
      </V.Card>
    </DemoFrame>
  )
}
type Entry = { name: string; children?: Entry[] }
const fileNames = (...names: string[]) => names.map((name) => ({ name }))
const tree: Entry[] = [
  {
    name: "components",
    children: [
      {
        name: "ui",
        children: fileNames(
          "button.tsx",
          "card.tsx",
          "dialog.tsx",
          "input.tsx",
          "select.tsx",
          "table.tsx"
        ),
      },
      ...fileNames("login-form.tsx", "register-form.tsx"),
    ],
  },
  { name: "lib", children: fileNames("utils.ts", "cn.ts", "api.ts") },
  {
    name: "hooks",
    children: fileNames(
      "use-media-query.ts",
      "use-debounce.ts",
      "use-local-storage.ts"
    ),
  },
  { name: "types", children: fileNames("index.d.ts", "api.d.ts") },
  { name: "public", children: fileNames("favicon.ico", "logo.svg", "images") },
  ...fileNames(
    "app.tsx",
    "layout.tsx",
    "globals.css",
    "package.json",
    "tsconfig.json",
    "README.md",
    ".gitignore"
  ),
]
function FileEntry({ entry }: { entry: Entry }) {
  const [open, set] = useState(false)
  return (
    <View style={{ gap: 4 }}>
      <V.Action
        accessibilityLabel={entry.name}
        accessibilityState={entry.children ? { expanded: open } : undefined}
        onPress={entry.children ? () => set(!open) : undefined}
        style={{
          minHeight: 32,
          paddingVertical: 4,
          paddingHorizontal: 10,
          gap: 8,
        }}
      >
        {entry.children && (
          <V.DisclosureCaret open={open} openAngle={90}>
            <Glyph name="CaretRight" size={14} />
          </V.DisclosureCaret>
        )}
        <Glyph name={entry.children ? "Folder" : "File"} size={16} />
        <V.Text type="label">{entry.name}</V.Text>
      </V.Action>
      {entry.children && (
        <V.DisclosurePanel open={open}>
          <View style={{ marginLeft: 20, gap: 4 }}>
            {entry.children.map((child) => (
              <FileEntry key={child.name} entry={child} />
            ))}
          </View>
        </V.DisclosurePanel>
      )}
    </View>
  )
}
function FileTree() {
  const [tab, setTab] = useState("explorer")
  return (
    <DemoFrame width={256}>
      <V.Card style={{ padding: 16, gap: 8 }}>
        <V.Tabs value={tab} onValueChange={setTab}>
          <V.TabsList aria-label="File browser" stretch>
            <V.TabsTrigger value="explorer">Explorer</V.TabsTrigger>
            <V.TabsTrigger value="outline">Outline</V.TabsTrigger>
          </V.TabsList>
        </V.Tabs>
        <View style={{ gap: 4 }}>
          {tree.map((entry) => (
            <FileEntry key={entry.name} entry={entry} />
          ))}
        </View>
      </V.Card>
    </DemoFrame>
  )
}
const numberedSlides = Array.from({ length: 7 }, (_, i) => ({
  key: String(i + 1),
  title: `Slide ${i + 1}`,
}))
function TimedActions({
  page,
  setPage,
}: {
  page: number
  setPage: (page: number) => void
}) {
  const [playing, play] = useState(false)
  const [open, setOpen] = useState(false)
  const [watchlist, setWatchlist] = useState(() => new Set<number>())
  const saved = watchlist.has(page)
  const reduced = V.useReducedMotion()
  useEffect(() => play(!reduced), [reduced])
  return (
    <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
      <V.Popover open={open} onOpenChange={setOpen}>
        <V.SplitButton
          trigger={
            <V.PopoverTrigger
              aria-label="Playback options"
              variant="default"
              size="icon-lg"
            >
              <V.MorphIcon name="chevron" active={open} />
            </V.PopoverTrigger>
          }
        >
          <V.Button
            size="icon-lg"
            aria-label="Play from start"
            onClick={() => {
              setPage(1)
              play(true)
            }}
          >
            <V.MorphIcon name="play-pause" active={false} />
          </V.Button>
        </V.SplitButton>
        <V.PopoverContent side="top" align="start" preferredWidth={216}>
          <V.PopoverTitle>Playback</V.PopoverTitle>
          <V.Field orientation="horizontal">
            <V.FieldLabel style={{ flex: 1, minHeight: 48 }}>
              Autoplay
            </V.FieldLabel>
            <V.Switch
              checked={playing}
              onCheckedChange={play}
              style={{ alignSelf: "center" }}
            />
          </V.Field>
        </V.PopoverContent>
      </V.Popover>
      <V.Button
        size="icon-lg"
        variant="secondary"
        aria-label="Watchlist"
        accessibilityState={{ selected: saved }}
        onClick={() => {
          const next = new Set(watchlist)
          if (saved) next.delete(page)
          else next.add(page)
          setWatchlist(next)
        }}
      >
        <V.MorphIcon name="plus-check" active={saved} />
      </V.Button>
      <V.HeroControls
        slides={numberedSlides}
        active={page - 1}
        playing={playing}
        running={!open}
        playLabel="Play slides"
        pauseLabel="Pause rotation"
        onTogglePlaying={() => play(!playing)}
        onSelect={(index) => setPage(index + 1)}
        onElapsed={() => setPage((page % numberedSlides.length) + 1)}
      />
    </View>
  )
}
type CarouselKind = "size" | "spacing" | "orientation" | "api" | "plugin"
function SlideCarousel({ kind }: { kind: CarouselKind }) {
  const { width } = useWindowDimensions(),
    p = V.usePalette(),
    corners = V.useControlRadii(),
    [page, setPage] = useState(1)
  const vertical = kind === "orientation",
    multi = kind === "size" || kind === "spacing",
    auto = kind === "plugin"
  const font = multi ? (kind === "size" ? 30 : 24) : vertical ? 30 : 36
  return (
    <DemoFrame
      width={
        vertical || auto
          ? 320
          : (multi
              ? width >= 768
                ? 384
                : width >= 640
                  ? 320
                  : 192
              : width >= 640
                ? 320
                : 160) + 80
      }
      gap={8}
    >
      <V.Carousel
        aria-label="Numbered slides"
        page={page}
        onPageChange={setPage}
        loop={auto}
        gap={kind === "spacing" || vertical ? 12 : multi ? 24 : auto ? 8 : 2}
        orientation={vertical ? "vertical" : "horizontal"}
        slidesPerView={vertical ? 2 : multi ? (width >= 1024 ? 3 : 2) : 1}
      >
        <V.CarouselContent>
          {numberedSlides
            .slice(0, auto ? numberedSlides.length : 5)
            .map(({ key: i }) => (
              <V.CarouselItem key={i}>
                <View
                  style={{
                    paddingVertical: vertical ? 0 : 24,
                    flex: vertical ? 1 : undefined,
                    width: "100%",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: corners.lg,
                    borderColor: p.border,
                    borderWidth: 1,
                    backgroundColor: p.card,
                  }}
                >
                  <View
                    style={{
                      width: "100%",
                      aspectRatio: vertical ? undefined : 1,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <V.Text
                      type="heading"
                      style={{
                        fontSize: font,
                        lineHeight: font + 6,
                        fontWeight: "600",
                      }}
                    >
                      {i}
                    </V.Text>
                  </View>
                </View>
              </V.CarouselItem>
            ))}
        </V.CarouselContent>
        <V.CarouselPrevious />
        <V.CarouselNext />
      </V.Carousel>
      {kind === "api" && (
        <View style={{ alignItems: "center" }}>
          <Hint>Slide {page} of 5</Hint>
        </View>
      )}
      {auto && <TimedActions page={page} setPage={setPage} />}
    </DemoFrame>
  )
}
const artworks = [
  { artist: "Ornella Binni", image: require("./assets/art-ornella.jpg") },
  { artist: "Tom Byrom", image: require("./assets/art-tom.jpg") },
  { artist: "Vladimir Malyavko", image: require("./assets/art-vladimir.jpg") },
]
function HorizontalArt() {
  const radii = V.useControlRadii()
  const p = V.usePalette()
  return (
    <DemoFrame width={384}>
      <View
        style={{
          borderWidth: 1,
          borderColor: p.border,
          borderRadius: radii.md,
          overflow: "hidden",
        }}
      >
        <ScrollView horizontal contentContainerStyle={{ padding: 16, gap: 16 }}>
          {artworks.map((work) => (
            <View key={work.artist} style={{ gap: 8 }}>
              <V.PosterFrame>
                <Image
                  source={work.image}
                  accessibilityLabel={"Photo by " + work.artist}
                  style={{ width: 150, height: 200 }}
                  resizeMode="cover"
                />
              </V.PosterFrame>
              <V.Text type="caption" style={{ color: p["muted-foreground"] }}>
                Photo by{" "}
                <V.Text type="caption" style={{ fontWeight: "600" }}>
                  {work.artist}
                </V.Text>
              </V.Text>
            </View>
          ))}
        </ScrollView>
      </View>
    </DemoFrame>
  )
}
export const galleryNavExamples = {
  "breadcrumb-basic": () => <Crumbs kind="basic" />,
  "breadcrumb-separator": () => <Crumbs kind="separator" />,
  "breadcrumb-dropdown": () => <Crumbs kind="dropdown" />,
  "breadcrumb-ellipsis": () => <Crumbs kind="ellipsis" />,
  "breadcrumb-link": () => <Crumbs kind="link" />,
  "pagination-simple": PageNumbers,
  "pagination-icons-only": PageSize,
  "resizable-vertical": () => <SplitPanels vertical />,
  "resizable-handle": () => <SplitPanels />,
  "collapsible-basic": ProductDetails,
  "collapsible-settings": RadiusSettings,
  "collapsible-file-tree": FileTree,
  "scroll-area-horizontal-demo": HorizontalArt,
  "carousel-size": () => <SlideCarousel kind="size" />,
  "carousel-spacing": () => <SlideCarousel kind="spacing" />,
  "carousel-orientation": () => <SlideCarousel kind="orientation" />,
  "carousel-api": () => <SlideCarousel kind="api" />,
  "carousel-plugin": () => <SlideCarousel kind="plugin" />,
}
