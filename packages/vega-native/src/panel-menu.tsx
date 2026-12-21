import React, { createRef, useEffect, useRef, useState } from "react"
import { Platform, ScrollView, useWindowDimensions, View } from "react-native"

import { Action } from "./action"
import { Text, usePalette } from "./foundations"
import { keyboardProps } from "./keys"
import { MorphIcon } from "./morph-icon"
import { Overlay } from "./overlay"
import { PanelMenuViewport } from "./panel-menu-viewport"

type Entry = {
  label: string
  detail?: string
  icon?: React.ReactNode
  onPress?: () => void
}
type Group = {
  label: string
  width: number
  columns?: 1 | 2
  entries: readonly Entry[]
}
export type PanelMenuProps = {
  label: string
  groups: readonly Group[]
  links?: readonly Entry[]
}
type PendingFocus = { label: string; index: number }
function MenuLinks({
  group,
  panelWidth,
  pending,
  close,
  activate,
}: {
  group: Group
  panelWidth: number
  pending: React.RefObject<PendingFocus | null>
  close: () => void
  activate: (entry: Entry) => void
}) {
  const p = usePalette()
  const { height } = useWindowDimensions()
  const innerWidth = panelWidth - 16
  const twoColumns = group.columns === 2 && innerWidth >= 400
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
          style={twoColumns ? { width: (innerWidth - 8) / 2 } : undefined}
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
            {...keyboardProps(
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
              minHeight: entry.icon && Platform.OS === "macos" ? 32 : 48,
            }}
          >
            {entry.icon}
            <Text
              accessible={false}
              type="label"
              style={{ fontSize: 14, lineHeight: 16, flexShrink: 1 }}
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

export function PanelMenu({ label, groups, links }: PanelMenuProps) {
  const [index, select] = useState<number | null>(null)
  const { width } = useWindowDimensions(),
    palette = usePalette()
  const desktop = Platform.OS === "macos"
  const region = useRef<View>(null),
    returnFocus = useRef<View>(null)
  const anchorRefs = useRef(new Map<string, React.RefObject<View | null>>())
  const anchors = groups.map(({ label }) => {
    const ref = anchorRefs.current.get(label) ?? createRef<View>()
    anchorRefs.current.set(label, ref)
    return ref
  })
  const pending = useRef<PendingFocus | null>(null)
  const openedBy = useRef<"hover" | "press">("press")
  const [, requestFocus] = useState(0)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const active = index !== null && groups[index] ? index : null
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
    dismiss(!entry.onPress)
    entry.onPress?.()
  }
  const panels = groups.map((group) => {
    // The overlay owns the one-point border on both edges.
    const panelWidth = Math.min(width - 16, group.width) - 2
    return {
      width: panelWidth,
      content: (
        <MenuLinks
          group={group}
          panelWidth={panelWidth}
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
      <View
        accessibilityLabel={label}
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {groups.map((group, i) => (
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
            {...keyboardProps(
              ["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "Escape"],
              (key) => {
                if (key === "Escape") {
                  dismiss(true)
                  return
                }
                if (key === "ArrowLeft" || key === "ArrowRight") {
                  const step = key === "ArrowLeft" ? -1 : 1
                  const neighbor = (i + step + groups.length) % groups.length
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
            style={{ paddingHorizontal: 16, minHeight: 40, gap: 4 }}
          >
            <Text accessible={false} type="label">
              {group.label}
            </Text>
            <MorphIcon
              name="chevron"
              active={active === i}
              size={12}
              color={palette["muted-foreground"]}
            />
          </Action>
        ))}
        {links?.map((entry) => (
          <Action
            key={entry.label}
            accessibilityRole="link"
            onPress={() => activate(entry)}
            style={{ paddingHorizontal: 14 }}
          >
            {entry.label}
          </Action>
        ))}
      </View>
      {active !== null && (
        <Overlay
          placement="navigation"
          anchor={anchors[active]}
          returnFocus={returnFocus}
          triggerRegion={desktop ? region : undefined}
          modal={!desktop}
          trapFocus={!desktop}
          preferredWidth={panels[active].width + 2}
          panelStyle={desktop ? { width: "auto" } : undefined}
          onDismiss={() => dismiss(true)}
        >
          <PanelMenuViewport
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
