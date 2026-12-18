import { useState } from "react"
import {
  Action,
  Button,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
  Tabs,
  TabsList,
  TabsTrigger,
  Text,
  usePalette,
} from "@jackkkonggg/vega-native"
import { ScrollView, View, useWindowDimensions } from "react-native"

import { CopyButton, useCopy } from "./article-code"
import type { Page } from "./catalog-model"
import { CodeSyntax } from "./code-syntax"
import { BlockGalleryPage, ChartGalleryPage } from "./galleries"
import { Glyph } from "./galleries/glyph"
import { registryCommand } from "./reference-model"
import { useManager } from "./registry-command"
import { registryItem } from "./registry-source"

function Separator() {
  const p = usePalette()
  return <View style={{ height: 16, width: 1, backgroundColor: p.border }} />
}

function CopyInstall({ slug, full = false }: { slug: string; full?: boolean }) {
  const command = registryCommand(useManager(), slug)
  const { copied, copy } = useCopy()
  return (
    <Button
      size="sm"
      variant="outline"
      testID={"install-" + slug}
      aria-label={"Copy install command for " + slug}
      style={{ gap: 4, paddingHorizontal: 8 }}
      onClick={() => copy(command)}
    >
      <Glyph name={copied ? "Check" : "Terminal"} size={15} />
      {copied ? "Copied" : full ? command : "Copy install"}
    </Button>
  )
}

function GalleryCode({
  slug,
  chart = false,
}: {
  slug: string
  chart?: boolean
}) {
  const p = usePalette()
  const { files } = registryItem(slug)
  const [selected, select] = useState(0)
  const file = files[selected]
  const { width } = useWindowDimensions()
  const sidebar = !chart && width >= 1024
  const numbers = file.code
    .split("\n")
    .map((_, i) => i + 1)
    .join("\n")
  const metrics = { fontSize: 13, lineHeight: 24 }
  return (
    <View
      style={{
        flex: 1,
        flexDirection: sidebar ? "row" : "column",
        backgroundColor: p.card,
      }}
    >
      {files.length > 1 && (
        <ScrollView
          horizontal={!sidebar}
          style={{
            flexGrow: 0,
            width: sidebar ? 288 : undefined,
            backgroundColor: p.background,
          }}
          contentContainerStyle={{ padding: 12, gap: 4 }}
        >
          {files.map((f, i) => (
            <Action
              key={f.path}
              active={i === selected}
              accessibilityState={{ selected: i === selected }}
              accessibilityLabel={f.target ?? f.path}
              onPress={() => select(i)}
            >
              <Glyph name="FileCode" size={16} />
              <Text
                accessible={false}
                type="label"
                numberOfLines={1}
                style={{ flexShrink: 1 }}
              >
                {f.path.split("/").pop()}
              </Text>
            </Action>
          ))}
        </ScrollView>
      )}
      <View style={{ flex: 1 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            paddingHorizontal: 16,
            minHeight: 48,
            borderBottomWidth: 1,
            borderColor: p.border,
          }}
        >
          <Glyph name="FileCode" size={16} />
          <Text
            type="label"
            style={{ flex: 1 }}
            numberOfLines={1}
            ellipsizeMode="middle"
          >
            {chart ? slug : (file.target ?? file.path)}
          </Text>
          {chart && <CopyInstall slug={slug} />}
          <CopyButton
            key={file.path}
            text={file.code}
            name={slug + "-source"}
          />
        </View>
        <ScrollView key={file.path} nestedScrollEnabled style={{ flex: 1 }}>
          <ScrollView
            horizontal
            contentContainerStyle={{ padding: 16, gap: 16 }}
          >
            <Text
              accessible={false}
              type="metadata"
              style={{
                ...metrics,
                textAlign: "right",
                color: p["muted-foreground"],
              }}
            >
              {numbers}
            </Text>
            <Text
              testID={"source-" + slug}
              selectable
              type="metadata"
              style={metrics}
            >
              <CodeSyntax {...file} />
            </Text>
          </ScrollView>
        </ScrollView>
      </View>
    </View>
  )
}

type ViewerProps = { page: Page; open: (page: Page) => void }
const icons: Record<string, string> = {
  Area: "ChartLine",
  Line: "ChartLine",
  Bar: "ChartBar",
  Pie: "ChartPie",
  Radar: "Hexagon",
  Radial: "Broadcast",
  Tooltip: "Cursor",
}

export function ChartViewer({ page, open }: ViewerProps) {
  const p = usePalette()
  const { slug, group } = page
  const { height } = useWindowDimensions()
  const muted = p["muted-foreground"]
  return (
    <View>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 12,
          paddingVertical: 8,
          gap: 8,
        }}
      >
        <Action
          testID={"gallery-charts-" + slug}
          accessibilityLabel={"Open " + page.title}
          onPress={() => open(page)}
          style={{
            paddingHorizontal: 4,
            paddingVertical: 0,
            minHeight: 24,
            gap: 6,
            flexShrink: 1,
          }}
        >
          <Glyph name={icons[group]} size={14} color={muted} />
          <Text
            accessible={false}
            type="body-sm"
            style={{ color: muted, fontSize: 13 }}
          >
            {group === "Tooltip" ? group : group + " Chart"}
          </Text>
        </Action>
        <View style={{ flex: 1 }} />
        <CopyButton text={registryItem(slug).files[0].code} name={slug} />
        <Separator />
        <Sheet>
          <SheetTrigger size="xs" testID={"view-" + slug}>
            View Code
          </SheetTrigger>
          <SheetContent side="right" preferredWidth={700}>
            <SheetTitle>Code</SheetTitle>
            <View style={{ height: Math.max(140, height - 136) }}>
              <GalleryCode slug={slug} chart />
            </View>
          </SheetContent>
        </Sheet>
      </View>
      <View style={{ minHeight: 460 }}>
        <ChartGalleryPage slug={slug} />
      </View>
    </View>
  )
}

const devices = [
  ["Desktop", "Monitor", 100],
  ["Tablet", "DeviceTablet", 60],
  ["Mobile", "DeviceMobile", 30],
] as const

export function BlockViewer({ page, open }: ViewerProps) {
  const p = usePalette()
  const { slug } = page
  const { width, height } = useWindowDimensions()
  const desktop = width >= 1024
  const [view, setView] = useState("preview")
  const [codeOpened, setCodeOpened] = useState(false)
  const [layout, setLayout] = useState([100, 0])
  const [version, refresh] = useState(0)
  const previewHeight = parseInt(
    registryItem(slug).meta?.iframeHeight ?? "930",
    10
  )
  const iconStyle = {
    minHeight: 24,
    width: 24,
    paddingHorizontal: 0,
    paddingVertical: 0,
    justifyContent: "center",
  } as const
  const frame = {
    borderColor: p.border,
    borderWidth: 1,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: p.background,
  } as const
  const openBlock = () => open(page)
  const preview = (
    <ScrollView
      key={version}
      nestedScrollEnabled
      style={{ ...frame, flex: 1 }}
      keyboardShouldPersistTaps="handled"
    >
      <BlockGalleryPage slug={slug} />
    </ScrollView>
  )
  return (
    <View style={{ gap: desktop ? 16 : 12 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          paddingLeft: desktop ? 8 : 0,
          paddingRight: desktop ? 24 : 0,
        }}
      >
        <View style={{ width: 134 }}>
          <Tabs
            value={view}
            onValueChange={(next) => {
              if (next === "code") setCodeOpened(true)
              setView(next)
            }}
          >
            <TabsList
              stretch
              testID={"view-" + slug}
              aria-label={slug + " view"}
            >
              <TabsTrigger value="preview" aria-label="Preview">
                <Text type="label" numberOfLines={1} style={{ fontSize: 12 }}>
                  Preview
                </Text>
              </TabsTrigger>
              <TabsTrigger value="code" aria-label="Code">
                <Text type="label" numberOfLines={1} style={{ fontSize: 12 }}>
                  Code
                </Text>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </View>
        {desktop ? (
          <>
            <Separator />
            <Action
              onPress={openBlock}
              accessibilityLabel={"Open " + page.title}
              style={{ flex: 1, paddingVertical: 0, paddingHorizontal: 6 }}
            >
              <Text
                accessible={false}
                type="label"
                numberOfLines={1}
                style={{ flexShrink: 1 }}
              >
                {page.description?.replace(/\.$/, "") ?? page.title}
              </Text>
            </Action>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                borderColor: p.border,
                borderWidth: 1,
                borderRadius: 6,
                padding: 3,
              }}
            >
              {devices.map(([name, icon, size]) => (
                <Action
                  key={name}
                  testID={slug + "-" + name.toLowerCase()}
                  accessibilityLabel={name}
                  active={layout[0] === size}
                  accessibilityState={{ selected: layout[0] === size }}
                  style={iconStyle}
                  onPress={() => {
                    setView("preview")
                    setLayout([size, 100 - size])
                  }}
                >
                  <Glyph name={icon} size={14} />
                </Action>
              ))}
              <Separator />
              <Action
                testID={"gallery-blocks-" + slug}
                accessibilityLabel={"Open " + page.title + " in full view"}
                style={iconStyle}
                onPress={openBlock}
              >
                <Glyph name="CornersOut" size={14} />
              </Action>
              <Separator />
              <Action
                testID={"refresh-" + slug}
                accessibilityLabel="Refresh Preview"
                style={iconStyle}
                onPress={() => {
                  setView("preview")
                  refresh((n) => n + 1)
                }}
              >
                <Glyph name="ArrowClockwise" size={14} />
              </Action>
            </View>
            <Separator />
          </>
        ) : (
          <View style={{ flex: 1 }} />
        )}
        <CopyInstall slug={slug} full={desktop} />
      </View>
      {!desktop && (
        <Action
          testID={"gallery-blocks-" + slug}
          onPress={openBlock}
          accessibilityLabel={"Open " + page.title}
        >
          <Text
            type="label"
            accessible={false}
            numberOfLines={1}
            style={{ flex: 1 }}
          >
            {page.description}
          </Text>
          <Text
            type="metadata"
            accessible={false}
            style={{ color: p["muted-foreground"] }}
          >
            {slug}
          </Text>
        </Action>
      )}
      {codeOpened && (
        <View
          accessibilityElementsHidden={view !== "code"}
          style={{
            ...frame,
            display: view === "code" ? "flex" : "none",
            height: desktop ? previewHeight : height * 0.65,
            marginRight: desktop ? 14 : 0,
          }}
        >
          <GalleryCode slug={slug} />
        </View>
      )}
      <View
        style={{ display: view === "code" ? "none" : "flex" }}
        accessibilityElementsHidden={view === "code"}
      >
        {desktop ? (
          <ResizablePanelGroup
            layout={layout}
            onLayoutChange={setLayout}
            style={{ height: previewHeight, borderWidth: 0 }}
          >
            <ResizablePanel minSize={30}>{preview}</ResizablePanel>
            <ResizableHandle withHandle aria-label={"Resize " + page.title} />
            <ResizablePanel minSize={0}>
              <View style={{ flex: 1, backgroundColor: p.muted }} />
            </ResizablePanel>
          </ResizablePanelGroup>
        ) : (
          <View style={{ height: previewHeight }}>{preview}</View>
        )}
      </View>
    </View>
  )
}
