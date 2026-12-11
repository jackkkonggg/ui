import React, { createRef, useEffect, useRef, useState } from "react"
import {
  Action,
  DisclosureCaret,
  NavigationMenuViewport,
  Overlay,
  Text,
  usePalette,
} from "@jackkkonggg/vega-native"
import { Platform, ScrollView, useWindowDimensions, View } from "react-native"

import { indexOf, library, type Page } from "../catalog-model"
import { Glyph } from "../galleries/glyph"
import { DemoRow } from "./layout"

type Entry = {
  label: string
  detail?: string
  icon?: string
  destination?: Page
}
type Group = { label: string; width: number; entries: Entry[] }
const starting = indexOf("Foundations")
const groups: Group[] = [
  {
    label: "Getting started",
    width: 402,
    entries: [
      {
        label: "Introduction",
        detail: "Re-usable components built with Tailwind CSS.",
        destination: starting,
      },
      {
        label: "Installation",
        detail: "How to install dependencies and structure your app.",
        destination: library.Foundations.find((p) => p.slug === "installation"),
      },
      {
        label: "Typography",
        detail: "Styles for headings, paragraphs, lists...etc",
        destination: library.Foundations.find((p) => p.slug === "typography"),
      },
    ],
  },
  {
    label: "Components",
    width: 618,
    entries: [
      [
        "Alert Dialog",
        "alert-dialog",
        "A modal dialog that interrupts the user with important content and expects a response.",
      ],
      [
        "Hover Card",
        "hover-card",
        "For sighted users to preview content available behind a link.",
      ],
      [
        "Progress",
        "progress",
        "Displays an indicator showing the completion progress of a task, typically displayed as a progress bar.",
      ],
      [
        "Scroll-area",
        "scroll-area",
        "Visually or semantically separates content.",
      ],
      [
        "Tabs",
        "tabs",
        "A set of layered sections of content—known as tab panels—that are displayed one at a time.",
      ],
      [
        "Tooltip",
        "tooltip",
        "A popup that displays information related to an element when the element receives keyboard focus or the mouse hovers over it.",
      ],
    ].map(([label, slug, detail]) => ({
      label,
      detail,
      destination: library.Components.find((p) => p.slug === slug),
    })),
  },
  {
    label: "With Icon",
    width: 218,
    entries: [
      { label: "Backlog", icon: "WarningCircle" },
      { label: "To Do", icon: "CircleDashed" },
      { label: "Done", icon: "CheckCircle" },
    ],
  },
]
function keys(names: string[], action: (key: string) => void) {
  if (Platform.OS !== "macos") return {}
  return {
    keyDownEvents: names.map((key) => ({ key })),
    onKeyDown: (e: {
      nativeEvent: { key: string }
      preventDefault(): void
      stopPropagation(): void
    }) => {
      if (!names.includes(e.nativeEvent.key)) return
      e.preventDefault()
      e.stopPropagation()
      action(e.nativeEvent.key)
    },
  }
}
type PendingFocus = { label: string; index: number }
function MenuLinks({
  group,
  pending,
  close,
  activate,
}: {
  group: Group
  pending: React.RefObject<PendingFocus | null>
  close: () => void
  activate: (entry: Entry) => void
}) {
  const p = usePalette(),
    { width, height } = useWindowDimensions()
  const twoColumns = group.label === "Components" && width >= 768
  const entries = group.entries,
    links = useRef<(View | null)[]>([])
  function focus(index: number) {
    links.current[(index + entries.length) % entries.length]?.focus()
  }
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      style={{ maxHeight: Math.max(160, height - 120) }}
      contentContainerStyle={{
        padding: 8,
        gap: twoColumns ? 8 : 0,
        flexDirection: twoColumns ? "row" : "column",
        flexWrap: twoColumns ? "wrap" : "nowrap",
      }}
    >
      {entries.map((entry, i) => (
        <View
          key={entry.label}
          style={twoColumns ? { width: "49%" } : undefined}
        >
          <Action
            ref={(el) => {
              links.current[i] = el
              if (
                el &&
                pending.current?.label === group.label &&
                pending.current.index === i
              ) {
                pending.current = null
                requestAnimationFrame(() => el.focus())
              }
            }}
            accessibilityRole="link"
            accessibilityLabel={entry.label}
            accessibilityHint={entry.detail}
            onPress={() => activate(entry)}
            {...keys(
              [
                "ArrowUp",
                "ArrowDown",
                "ArrowLeft",
                "ArrowRight",
                "Home",
                "End",
                "Escape",
              ],
              (key) => {
                if (key === "Escape") close()
                else if (key === "Home" || key === "End")
                  focus(key === "Home" ? 0 : entries.length - 1)
                else {
                  const step =
                    twoColumns && ["ArrowUp", "ArrowDown"].includes(key) ? 2 : 1
                  focus(
                    i + (["ArrowUp", "ArrowLeft"].includes(key) ? -step : step)
                  )
                }
              }
            )}
            style={{
              alignItems: entry.icon ? "center" : "flex-start",
              flexDirection: entry.icon ? "row" : "column",
              paddingHorizontal: 8,
              paddingVertical: 8,
              gap: entry.icon ? 8 : 4,
              minHeight: entry.icon ? 32 : 48,
            }}
          >
            {entry.icon && (
              <Glyph
                name={entry.icon}
                size={16}
                color={p["muted-foreground"]}
              />
            )}
            <Text
              accessible={false}
              type="label"
              style={{ fontSize: 14, lineHeight: 16 }}
            >
              {entry.label}
            </Text>
            {entry.detail && (
              <Text
                accessible={false}
                type="body-sm"
                numberOfLines={2}
                style={{
                  color: p["muted-foreground"],
                  fontSize: 14,
                  lineHeight: 20,
                }}
              >
                {entry.detail}
              </Text>
            )}
          </Action>
        </View>
      ))}
    </ScrollView>
  )
}

export function NavigationMenuDemo({
  open,
}: { open?: (page: Page) => void } = {}) {
  const [index, select] = useState<number | null>(null)
  const { width } = useWindowDimensions(),
    palette = usePalette()
  const desktop = Platform.OS === "macos"
  const region = useRef<View>(null),
    returnFocus = useRef<View>(null)
  const [anchors] = useState(() => groups.map(() => createRef<View>()))
  const pending = useRef<PendingFocus | null>(null)
  const openedBy = useRef<"hover" | "press">("press")
  const [, requestFocus] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const visible = groups.flatMap((group, i) =>
    group.label !== "Components" || width >= 768 ? [i] : []
  )
  const active = index !== null && visible.includes(index) ? index : null
  useEffect(() => {
    if (index !== null && active === null) select(null)
  }, [index, active])
  function show(next: number | null, source: "hover" | "press" = "press") {
    clearTimeout(timer.current)
    if (next !== null) {
      openedBy.current = source
      returnFocus.current = anchors[next].current
    }
    select(next)
  }
  function later(next: number | null) {
    clearTimeout(timer.current)
    if (next === null && openedBy.current === "press") return
    if (active !== null && next !== null) {
      if (active !== next) show(next, "hover")
    } else timer.current = setTimeout(() => show(next, "hover"), 50)
  }
  function dismiss(focus = false) {
    pending.current = null
    show(null)
    if (focus && desktop) returnFocus.current?.focus()
  }
  function activate(entry: Entry) {
    dismiss(!entry.destination || !open)
    if (entry.destination) open?.(entry.destination)
  }
  const panels = groups.map((group) => {
    const preferredWidth =
      group.label === "Components" && width < 1024 ? 518 : group.width
    // The overlay owns the one-point border on both edges.
    return {
      width: Math.min(width - 16, preferredWidth) - 2,
      content: (
        <MenuLinks
          group={group}
          pending={pending}
          close={() => dismiss(true)}
          activate={activate}
        />
      ),
    }
  })
  return (
    <View
      ref={region}
      collapsable={false}
      style={{ alignSelf: "center", maxWidth: "100%" }}
    >
      <DemoRow gap={0}>
        {visible.map((i) => {
          const group = groups[i]
          return (
            <Action
              key={group.label}
              ref={anchors[i]}
              accessibilityLabel={group.label}
              accessibilityState={{ expanded: active === i }}
              active={active === i}
              onHoverIn={desktop ? () => later(i) : undefined}
              onHoverOut={desktop ? () => later(null) : undefined}
              onPress={() => {
                pending.current = null
                show(active === i && openedBy.current === "press" ? null : i)
              }}
              {...keys(
                ["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "Escape"],
                (key) => {
                  if (key === "Escape") {
                    dismiss(true)
                    return
                  }
                  if (key === "ArrowLeft" || key === "ArrowRight") {
                    const neighbor =
                      visible[
                        (visible.indexOf(i) +
                          (key === "ArrowLeft" ? -1 : 1) +
                          visible.length) %
                          visible.length
                      ]
                    anchors[neighbor].current?.focus()
                    if (active !== null) show(neighbor)
                    return
                  }
                  pending.current = {
                    label: group.label,
                    index: key === "ArrowUp" ? group.entries.length - 1 : 0,
                  }
                  show(i)
                  // A second key on an open trigger must also reach the mounted link.
                  if (active === i) requestFocus((n) => n + 1)
                }
              )}
              style={{ paddingHorizontal: 14, minHeight: 36, gap: 4 }}
            >
              <Text accessible={false} type="label">
                {group.label}
              </Text>
              <DisclosureCaret open={active === i}>
                <Glyph
                  name="CaretDown"
                  size={12}
                  color={palette["muted-foreground"]}
                />
              </DisclosureCaret>
            </Action>
          )
        })}
        <Action
          accessibilityRole="link"
          onPress={() => {
            dismiss()
            open?.(starting)
          }}
          style={{ paddingHorizontal: 14 }}
        >
          Docs
        </Action>
      </DemoRow>
      {active !== null && (
        <Overlay
          placement="navigation"
          anchor={anchors[active]}
          returnFocus={returnFocus}
          triggerRegion={desktop ? region : undefined}
          modal={desktop ? false : undefined}
          trapFocus={!desktop}
          preferredWidth={panels[active].width + 2}
          panelStyle={desktop ? { width: "auto" } : undefined}
          onDismiss={() => dismiss(true)}
        >
          <NavigationMenuViewport
            panels={panels}
            index={active}
            onPointerEnter={() => clearTimeout(timer.current)}
            onPointerLeave={desktop ? () => later(null) : undefined}
          />
        </Overlay>
      )}
    </View>
  )
}
