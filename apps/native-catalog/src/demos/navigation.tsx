import React, { useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { sharpRadii as radii } from "@jackkkonggg/vega-tokens"
import { useWindowDimensions, View } from "react-native"

import { DemoFrame, DemoIcon, DemoRow, Hint } from "./layout"

export function Order() {
  const [open, toggle] = useState(false),
    p = V.usePalette()
  const panel = {
    borderWidth: 1,
    borderColor: p.border,
    borderRadius: radii.md,
    paddingVertical: 8,
    paddingHorizontal: 16,
  }
  return (
    <DemoFrame width={350} gap={8}>
      <DemoRow
        style={{ justifyContent: "space-between", paddingHorizontal: 16 }}
      >
        <V.Text type="label-strong">Order #4189</V.Text>
        <V.Action
          accessibilityLabel="Toggle details"
          accessibilityState={{ expanded: open }}
          onPress={() => toggle(!open)}
        >
          <DemoIcon name="CaretUpDown" />
        </V.Action>
      </DemoRow>
      <DemoRow style={{ ...panel, justifyContent: "space-between" }}>
        <Hint>Status</Hint>
        <V.Text type="label">Shipped</V.Text>
      </DemoRow>
      <V.DisclosurePanel open={open}>
        <View style={{ gap: 8 }}>
          {[
            ["Shipping address", "100 Market St, San Francisco"],
            ["Items", "2x Studio Headphones"],
          ].map(([title, detail]) => (
            <View key={title} style={panel}>
              <V.Text type="label">{title}</V.Text>
              <Hint>{detail}</Hint>
            </View>
          ))}
        </View>
      </V.DisclosurePanel>
    </DemoFrame>
  )
}
export function Panels() {
  const { width } = useWindowDimensions()
  const center = (name: string) => (
    <View
      style={{
        flex: 1,
        maxHeight: name === "One" ? 200 : undefined,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <V.Text type="label-strong" style={{ fontSize: width < 768 ? 18.9 : 15 }}>
        {name}
      </V.Text>
    </View>
  )
  return (
    <DemoFrame width={384}>
      <V.ResizablePanelGroup style={{ height: 240 }}>
        <V.ResizablePanel defaultSize={50}>{center("One")}</V.ResizablePanel>
        <V.ResizableHandle withHandle />
        <V.ResizablePanel defaultSize={50}>
          <V.ResizablePanelGroup
            orientation="vertical"
            style={{ flex: 1, borderWidth: 0 }}
          >
            <V.ResizablePanel defaultSize={25}>
              {center("Two")}
            </V.ResizablePanel>
            <V.ResizableHandle withHandle />
            <V.ResizablePanel defaultSize={75}>
              {center("Three")}
            </V.ResizablePanel>
          </V.ResizablePanelGroup>
        </V.ResizablePanel>
      </V.ResizablePanelGroup>
    </DemoFrame>
  )
}
export function Tags() {
  const p = V.usePalette()
  return (
    <DemoFrame width={192}>
      <View
        style={{
          borderColor: p.border,
          borderWidth: 1,
          borderRadius: radii.md,
          overflow: "hidden",
        }}
      >
        <V.ScrollArea height={286}>
          <View style={{ padding: 16 }}>
            <V.Text type="label" style={{ marginBottom: 16, lineHeight: 14 }}>
              Tags
            </V.Text>
            {Array.from({ length: 50 }, (_, i) => (
              <View key={i} style={{ gap: 8, paddingBottom: 8 }}>
                <V.Text type="body-sm" style={{ lineHeight: 20 }}>
                  v1.2.0-beta.{50 - i}
                </V.Text>
                <V.Separator />
              </View>
            ))}
          </View>
        </V.ScrollArea>
      </View>
    </DemoFrame>
  )
}
export function SidebarSample() {
  const [open, toggle] = useState(false),
    [width, resize] = useState(0),
    [section, change] = useState("Playground"),
    [team, pick] = useState("Acme Inc"),
    [place, select] = useState(""),
    p = V.usePalette()
  const groups = [
    ["Playground", "History", "Starred", "Settings"],
    ["Models", "Genesis", "Explorer", "Quantum"],
    ["Documentation", "Introduction", "Get Started", "Tutorials", "Changelog"],
    ["Settings", "General", "Team", "Billing", "Limits"],
  ]
  return (
    <View
      style={{
        flexDirection: "row",
        // The web iframe fills a 4:2.5 frame including its 1pt border.
        height: width ? (width + 2) / 1.6 - 2 : undefined,
      }}
      onLayout={(e) => resize(e.nativeEvent.layout.width)}
    >
      <V.SidebarPanel open={open} width={Math.min(220, width * 0.78)}>
        <View
          style={{
            flexGrow: 1,
            padding: 8,
            gap: 8,
            backgroundColor: p.sidebar,
            borderRightWidth: 1,
            borderColor: p.border,
          }}
        >
          <V.DropdownMenu>
            <V.DropdownMenuTrigger aria-label={team}>
              {
                <>
                  <DemoIcon name="FolderSimple" />
                  <View>
                    <V.Text type="label">{team}</V.Text>
                    <Hint>Enterprise</Hint>
                  </View>
                </>
              }
            </V.DropdownMenuTrigger>
            <V.DropdownMenuContent>
              {["Acme Inc", "Acme Corp.", "Evil Corp."].map((label) => (
                <V.DropdownMenuItem key={label} onSelect={() => pick(label)}>
                  {label}
                </V.DropdownMenuItem>
              ))}
            </V.DropdownMenuContent>
          </V.DropdownMenu>
          <Hint>Platform</Hint>
          {groups.map(([name, ...items]) => (
            <View key={name}>
              <V.Action
                accessibilityState={{ expanded: section === name }}
                onPress={() => change(section === name ? "" : name)}
              >
                {name}
              </V.Action>
              <V.DisclosurePanel open={section === name}>
                {items.map((item) => (
                  <V.Action
                    key={item}
                    style={{ marginLeft: 16, minHeight: 28 }}
                    active={place === item}
                    onPress={() => select(item)}
                  >
                    {item}
                  </V.Action>
                ))}
              </V.DisclosurePanel>
            </View>
          ))}
          <Hint>Projects</Hint>
          {["Design Engineering", "Sales & Marketing", "Travel"].map((item) => (
            <V.Action
              key={item}
              active={place === item}
              onPress={() => select(item)}
            >
              {item}
            </V.Action>
          ))}
        </View>
      </V.SidebarPanel>
      <View
        style={{ paddingHorizontal: 16, paddingVertical: 8, gap: 16, flex: 1 }}
      >
        <V.Action
          accessibilityLabel="Toggle sidebar"
          accessibilityState={{ expanded: open }}
          onPress={() => toggle(!open)}
          style={{
            alignSelf: "flex-start",
            width: 32,
            justifyContent: "center",
            minHeight: 32,
            paddingHorizontal: 0,
          }}
        >
          <DemoIcon name="SidebarSimple" size={16} />
        </V.Action>
        {!!place && <Hint>{place}</Hint>}
      </View>
    </View>
  )
}
export function PaginationDemo() {
  const [page, go] = useState(2)
  const count = 10
  const first = Math.max(1, Math.min(count - 2, page - 1))
  return (
    <V.Pagination>
      <V.PaginationContent>
        <V.PaginationItem>
          <V.PaginationPrevious
            disabled={page === 1}
            onClick={() => go(page - 1)}
          />
        </V.PaginationItem>
        {first > 1 && (
          <V.PaginationItem>
            <V.PaginationEllipsis />
          </V.PaginationItem>
        )}
        {[first, first + 1, first + 2].map((n) => (
          <V.PaginationItem key={n}>
            <V.PaginationLink isActive={n === page} onClick={() => go(n)}>
              {n}
            </V.PaginationLink>
          </V.PaginationItem>
        ))}
        {first + 2 < count && (
          <V.PaginationItem>
            <V.PaginationEllipsis />
          </V.PaginationItem>
        )}
        <V.PaginationItem>
          <V.PaginationNext
            disabled={page === count}
            onClick={() => go(page + 1)}
          />
        </V.PaginationItem>
      </V.PaginationContent>
    </V.Pagination>
  )
}

export function ButtonGroupDemo() {
  const { width } = useWindowDimensions()
  const [mailLabel, setMailLabel] = useState("Personal")
  const [, pick] = useState("")
  return (
    <DemoRow gap={8}>
      {width >= 640 && (
        <V.Button
          size="icon"
          variant="outline"
          aria-label="Go Back"
          onClick={() => pick("Go Back")}
        >
          <V.Icon name="arrow-left" />
        </V.Button>
      )}
      <V.ButtonGroup>
        <V.Button variant="outline" onClick={() => pick("Archive")}>
          Archive
        </V.Button>
        <V.Button variant="outline" onClick={() => pick("Report")}>
          Report
        </V.Button>
      </V.ButtonGroup>
      <V.ButtonGroup>
        <V.Button variant="outline" onClick={() => pick("Snooze")}>
          Snooze
        </V.Button>
        <V.DropdownMenu>
          <V.DropdownMenuTrigger
            aria-label="More Options"
            style={{
              width: 40,
              paddingHorizontal: 0,
              justifyContent: "center",
            }}
          >
            <DemoIcon name="DotsThree" />
          </V.DropdownMenuTrigger>
          <V.DropdownMenuContent align="end">
            {["Mark as Read", "Archive"].map((label) => (
              <V.DropdownMenuItem key={label} onSelect={() => pick(label)}>
                {label}
              </V.DropdownMenuItem>
            ))}
            <V.DropdownMenuSeparator />
            {["Snooze", "Add to Calendar", "Add to List"].map((label) => (
              <V.DropdownMenuItem key={label} onSelect={() => pick(label)}>
                {label}
              </V.DropdownMenuItem>
            ))}
            <V.DropdownMenuSub>
              <V.DropdownMenuSubTrigger>Label As...</V.DropdownMenuSubTrigger>
              <V.DropdownMenuSubContent>
                <V.DropdownMenuRadioGroup
                  value={mailLabel}
                  onValueChange={setMailLabel}
                >
                  {["Personal", "Work", "Other"].map((label) => (
                    <V.DropdownMenuRadioItem key={label} value={label}>
                      {label}
                    </V.DropdownMenuRadioItem>
                  ))}
                </V.DropdownMenuRadioGroup>
              </V.DropdownMenuSubContent>
            </V.DropdownMenuSub>
            <V.DropdownMenuSeparator />
            <V.DropdownMenuItem
              variant="destructive"
              onSelect={() => pick("Trash")}
            >
              Trash
            </V.DropdownMenuItem>
          </V.DropdownMenuContent>
        </V.DropdownMenu>
      </V.ButtonGroup>
    </DemoRow>
  )
}

export function BreadcrumbDemo() {
  const [, pick] = useState("")
  return (
    <V.Breadcrumb>
      <V.BreadcrumbList>
        <V.BreadcrumbItem>
          <V.BreadcrumbLink onClick={() => pick("Home")}>Home</V.BreadcrumbLink>
        </V.BreadcrumbItem>
        <V.BreadcrumbSeparator />
        <V.BreadcrumbItem>
          <V.DropdownMenu>
            <V.DropdownMenuTrigger
              variant="ghost"
              size="sm"
              aria-label="Toggle menu"
              style={{ paddingHorizontal: 4, minHeight: 28 }}
            >
              <V.BreadcrumbEllipsis />
            </V.DropdownMenuTrigger>
            <V.DropdownMenuContent>
              {["Documentation", "Themes", "GitHub"].map((label) => (
                <V.DropdownMenuItem key={label} onSelect={() => pick(label)}>
                  {label}
                </V.DropdownMenuItem>
              ))}
            </V.DropdownMenuContent>
          </V.DropdownMenu>
        </V.BreadcrumbItem>
        <V.BreadcrumbSeparator />
        <V.BreadcrumbItem>
          <V.BreadcrumbLink onClick={() => pick("Components")}>
            Components
          </V.BreadcrumbLink>
        </V.BreadcrumbItem>
        <V.BreadcrumbSeparator />
        <V.BreadcrumbItem>
          <V.BreadcrumbPage>Breadcrumb</V.BreadcrumbPage>
        </V.BreadcrumbItem>
      </V.BreadcrumbList>
    </V.Breadcrumb>
  )
}

export function CarouselDemo() {
  return (
    <DemoFrame width={416}>
      <V.Carousel gap={8} aria-label="Numbered slides">
        <V.CarouselContent>
          {Array.from({ length: 5 }, (_, i) => (
            <V.CarouselItem key={i}>
              <V.Card
                style={{
                  borderWidth: 0,
                  alignItems: "center",
                  justifyContent: "center",
                  paddingVertical: 24,
                  paddingHorizontal: 0,
                }}
              >
                <View
                  style={{
                    width: "100%",
                    aspectRatio: 1,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <V.Text
                    type="heading"
                    style={{ fontSize: 36, lineHeight: 40 }}
                  >
                    {i + 1}
                  </V.Text>
                </View>
              </V.Card>
            </V.CarouselItem>
          ))}
        </V.CarouselContent>
        <V.CarouselPrevious />
        <V.CarouselNext />
      </V.Carousel>
    </DemoFrame>
  )
}
