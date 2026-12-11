import React, { useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { radii } from "@jackkkonggg/vega-tokens"
import { View } from "react-native"

import { DemoFrame, DemoIcon, DemoRow, Hint } from "./layout"
import { NavigationMenuDemo } from "./navigation-menu"

function Order() {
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
function Panels() {
  const center = (name: string) => (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <V.Text type="label-strong">{name}</V.Text>
    </View>
  )
  return (
    <DemoFrame width={384}>
      <V.Resizable
        style={{ height: 240 }}
        first={center("One")}
        second={
          <V.Resizable
            style={{ flex: 1, borderWidth: 0 }}
            orientation="vertical"
            initialSize={25}
            first={center("Two")}
            second={center("Three")}
          />
        }
      />
    </DemoFrame>
  )
}
function Tags() {
  const p = V.usePalette()
  return (
    <DemoFrame width={192}>
      <View
        style={{
          borderColor: p.border,
          borderWidth: 1,
          borderRadius: radii.md,
          height: 288,
          padding: 16,
        }}
      >
        <V.ScrollArea height={254}>
          <V.Text type="label" style={{ marginBottom: 12 }}>
            Tags
          </V.Text>
          {Array.from({ length: 50 }, (_, i) => (
            <View key={i} style={{ gap: 8, paddingBottom: 3 }}>
              <V.Text type="body-sm">v1.2.0-beta.{50 - i}</V.Text>
              <V.Separator />
            </View>
          ))}
        </V.ScrollArea>
      </View>
    </DemoFrame>
  )
}
function SidebarSample() {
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
      style={{ minHeight: 384, flexDirection: "row" }}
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
          <V.DropdownMenu
            bare
            label={team}
            trigger={
              <>
                <DemoIcon name="FolderSimple" />
                <View>
                  <V.Text type="label">{team}</V.Text>
                  <Hint>Enterprise</Hint>
                </View>
              </>
            }
            actions={["Acme Inc", "Acme Corp.", "Evil Corp."].map((label) => ({
              value: label,
              label,
              onSelect: () => pick(label),
            }))}
          />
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
      <View style={{ padding: 12, gap: 16, flex: 1 }}>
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
function MenuDemos({ slug }: { slug: string }) {
  const [, pick] = useState(""),
    [page, go] = useState(2)
  const actions = (names: string[]) =>
    names.map((label) => ({ label, value: label, onSelect: () => pick(label) }))
  if (slug === "pagination") {
    const first = Math.max(1, Math.min(8, page - 1))
    return (
      <DemoRow gap={4}>
        <V.Button
          variant="ghost"
          icon="caret-left"
          disabled={page === 1}
          onPress={() => go(page - 1)}
        >
          Previous
        </V.Button>
        {[first, first + 1, first + 2].map((n) => (
          <V.Button
            key={n}
            variant={n === page ? "outline" : "ghost"}
            accessibilityState={{ selected: n === page }}
            onPress={() => go(n)}
          >
            {String(n)}
          </V.Button>
        ))}
        {first < 8 && (
          <V.Action
            accessibilityLabel="More pages"
            onPress={() => go(Math.min(10, page + 3))}
          >
            <DemoIcon name="DotsThree" />
          </V.Action>
        )}
        <V.Button
          variant="ghost"
          endIcon={<DemoIcon name="CaretRight" />}
          disabled={page === 10}
          onPress={() => go(page + 1)}
        >
          Next
        </V.Button>
      </DemoRow>
    )
  }
  if (slug === "button-group") {
    const left = { borderTopRightRadius: 0, borderBottomRightRadius: 0 },
      right = {
        borderTopLeftRadius: 0,
        borderBottomLeftRadius: 0,
        marginLeft: -1,
      }
    return (
      <DemoRow gap={8}>
        <V.Button
          size="icon"
          variant="outline"
          icon="arrow-left"
          accessibilityLabel="Go Back"
          onPress={() => pick("Go Back")}
        />
        <V.ButtonGroup style={{ gap: 0 }}>
          <V.Button
            variant="outline"
            style={left}
            onPress={() => pick("Archive")}
          >
            Archive
          </V.Button>
          <V.Button
            variant="outline"
            style={right}
            onPress={() => pick("Report")}
          >
            Report
          </V.Button>
        </V.ButtonGroup>
        <V.ButtonGroup style={{ gap: 0 }}>
          <V.Button
            variant="outline"
            style={left}
            onPress={() => pick("Snooze")}
          >
            Snooze
          </V.Button>
          <V.DropdownMenu
            triggerStyle={{
              ...right,
              width: 38,
              paddingHorizontal: 0,
              justifyContent: "center",
            }}
            label="More Options"
            trigger={<DemoIcon name="DotsThree" />}
            actions={actions([
              "Mark as Read",
              "Archive",
              "Snooze",
              "Add to Calendar",
              "Add to List",
              "Label As...",
              "Trash",
            ])}
          />
        </V.ButtonGroup>
      </DemoRow>
    )
  }
  if (slug === "breadcrumb") {
    return (
      <DemoRow gap={4}>
        <V.Action onPress={() => pick("Home")} accessibilityRole="link">
          <Hint>Home</Hint>
        </V.Action>
        <DemoIcon name="CaretRight" size={14} muted />
        <V.DropdownMenu
          bare
          label="Toggle menu"
          trigger={<DemoIcon name="DotsThree" />}
          actions={actions(["Documentation", "Themes", "GitHub"])}
        />
        <DemoIcon name="CaretRight" size={14} muted />
        <V.Action onPress={() => pick("Components")} accessibilityRole="link">
          <Hint>Components</Hint>
        </V.Action>
        <DemoIcon name="CaretRight" size={14} muted />
        <V.Text type="body-sm">Breadcrumb</V.Text>
      </DemoRow>
    )
  }
  return <NavigationMenuDemo />
}
export function NavPreview({ slug }: { slug: string }) {
  switch (slug) {
    case "collapsible":
      return <Order />
    case "resizable":
      return <Panels />
    case "scroll-area":
      return <Tags />
    case "sidebar":
      return <SidebarSample />
    case "carousel":
      return (
        <DemoFrame width={416}>
          <V.Carousel
            label="Numbered slides"
            slides={Array.from({ length: 5 }, (_, i) => ({
              id: String(i + 1),
              content: (
                <V.Card
                  style={{
                    aspectRatio: 1,
                    alignItems: "center",
                    justifyContent: "center",
                    padding: 24,
                  }}
                >
                  <V.Text
                    type="heading"
                    style={{ fontSize: 36, lineHeight: 40 }}
                  >
                    {i + 1}
                  </V.Text>
                </V.Card>
              ),
            }))}
          />
        </DemoFrame>
      )
    default:
      return <MenuDemos slug={slug} />
  }
}
