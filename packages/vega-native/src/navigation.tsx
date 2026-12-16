import React, { useLayoutEffect, useState } from "react"
import { radii } from "@jackkkonggg/vega-tokens"
import { Animated, I18nManager, View } from "react-native"

import { Action } from "./action"
import type { Choice } from "./choices"
import { Button } from "./controls"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "./dropdown-menu"
import { Icon, Text, usePalette } from "./foundations"
import { motion, useReducedMotion } from "./motion"
import { OverlayBackground } from "./overlay-background"
import { PanelMenu, type PanelMenuProps } from "./panel-menu"

type NavProps = {
  label: string
  items: readonly Choice[]
  value: string
  onValueChange: (next: string) => void
}
export function NavigationMenu(
  props: (NavProps & { vertical?: boolean }) | PanelMenuProps
) {
  if ("groups" in props) return <PanelMenu {...props} />
  const { label, items, value, onValueChange, vertical = false } = props
  return (
    <View
      accessibilityLabel={label}
      style={{
        flexDirection: vertical ? "column" : "row",
        flexWrap: vertical ? "nowrap" : "wrap",
        gap: 3,
      }}
    >
      {items.map((item) => (
        <Action
          key={item.value}
          accessibilityRole="link"
          active={value === item.value}
          disabled={item.disabled}
          accessibilityState={{ selected: value === item.value }}
          onPress={() => onValueChange(item.value)}
        >
          {item.label}
        </Action>
      ))}
    </View>
  )
}
export function Breadcrumb({
  items,
}: {
  items: readonly {
    label: string
    onPress?: () => void
    /** The items of a menu this crumb opens, as `DropdownMenuItem`s. */
    menu?: React.ReactNode
  }[]
}) {
  const p = usePalette()
  return (
    <View
      accessibilityLabel="Breadcrumb"
      style={{
        flexDirection: "row",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 6,
      }}
    >
      {items.map((item, i) => (
        <React.Fragment key={i}>
          {i > 0 && (
            <Icon name="caret-right" size={14} color={p["muted-foreground"]} />
          )}
          {item.menu ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                variant="ghost"
                size="sm"
                aria-label={item.label}
                style={{ paddingHorizontal: 4, minHeight: 28 }}
              >
                …
              </DropdownMenuTrigger>
              <DropdownMenuContent>{item.menu}</DropdownMenuContent>
            </DropdownMenu>
          ) : item.onPress ? (
            <Action
              accessibilityRole="link"
              style={{ paddingHorizontal: 0 }}
              onPress={item.onPress}
            >
              <Text type="body-sm" style={{ color: p["muted-foreground"] }}>
                {item.label}
              </Text>
            </Action>
          ) : (
            <Text type="body-sm">{item.label}</Text>
          )}
        </React.Fragment>
      ))}
    </View>
  )
}
export function Pagination({
  page,
  count,
  onPageChange,
}: {
  page: number
  count: number
  onPageChange: (next: number) => void
}) {
  const [width, measure] = useState(0)
  const first = Math.max(1, Math.min(count - 2, page - 1))
  const compact = width < 390
  const previous = {
    disabled: page <= 1,
    onPress: () => onPageChange(page - 1),
  }
  const next = {
    disabled: page >= count,
    onPress: () => onPageChange(page + 1),
  }
  return (
    <View
      accessibilityLabel="Pagination"
      onLayout={(e) => measure(e.nativeEvent.layout.width)}
      style={{
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 4,
        flexWrap: "wrap",
      }}
    >
      {compact ? (
        <Button {...previous} variant="ghost" size="icon" aria-label="Previous">
          <Icon name="caret-left" />
        </Button>
      ) : (
        <Button {...previous} variant="ghost">
          <Icon name="caret-left" />
          Previous
        </Button>
      )}
      {first > 1 && <Text accessible={false}>…</Text>}
      {Array.from(
        { length: Math.min(3, Math.max(0, count)) },
        (_, i) => first + i
      ).map((n) => (
        <Button
          key={n}
          variant={n === page ? "outline" : "ghost"}
          style={{ minWidth: 38, paddingHorizontal: 4 }}
          accessibilityState={{ selected: n === page }}
          onClick={() => onPageChange(n)}
        >
          {String(n)}
        </Button>
      ))}
      {first + 2 < count && <Text accessible={false}>…</Text>}
      {compact ? (
        <Button {...next} variant="ghost" size="icon" aria-label="Next">
          <Icon name="caret-right" />
        </Button>
      ) : (
        <Button {...next} variant="ghost">
          Next
          <Icon name="caret-right" size={16} />
        </Button>
      )}
    </View>
  )
}
export function SidebarPanel({
  open,
  width,
  collapsedWidth = 0,
  side = "start",
  children,
}: {
  open: boolean
  width: number
  collapsedWidth?: number
  side?: "start" | "end"
  children: React.ReactNode
}) {
  const target = open ? width : collapsedWidth
  const covered = !open && !collapsedWidth
  const reduced = useReducedMotion()
  const [panelWidth] = useState(() => new Animated.Value(target))
  const [hidden, setHidden] = useState(covered)
  useLayoutEffect(() => {
    if (!covered) setHidden(false)
    if (reduced) {
      panelWidth.setValue(target)
      setHidden(covered)
      return
    }
    const run = Animated.timing(panelWidth, {
      toValue: target,
      duration: motion.ui,
      easing: motion.ease,
      isInteraction: false,
      useNativeDriver: false,
    })
    run.start(({ finished }) => {
      if (finished) setHidden(covered)
    })
    return () => run.stop()
  }, [panelWidth, target, covered, reduced])
  const fromLeft = (side === "start") !== I18nManager.isRTL
  return (
    <Animated.View
      style={{
        width: panelWidth,
        flexShrink: 0,
        overflow: "hidden",
        alignItems: fromLeft ? "flex-end" : "flex-start",
      }}
    >
      <OverlayBackground
        covered={covered}
        pointerEvents={covered ? "none" : "auto"}
        style={{
          display: hidden && covered ? "none" : "flex",
          width: collapsedWidth ? "100%" : width,
          flexGrow: 1,
        }}
      >
        {children}
      </OverlayBackground>
    </Animated.View>
  )
}

export function Sidebar(props: NavProps & { children?: React.ReactNode }) {
  const [open, set] = useState(true),
    [available, resize] = useState(0),
    p = usePalette()
  return (
    <View style={{ gap: 6 }}>
      <Button
        accessibilityState={{ expanded: open }}
        onClick={() => set(!open)}
      >
        {open ? "Hide sidebar" : "Show sidebar"}
      </Button>
      <View
        style={{ flexDirection: "row" }}
        onLayout={(e) => resize(e.nativeEvent.layout.width)}
      >
        <SidebarPanel open={open} width={Math.min(208, available * 0.52)}>
          <View
            style={{
              marginEnd: 8,
              padding: 6,
              backgroundColor: p.sidebar,
              borderRadius: radii.md,
            }}
          >
            <NavigationMenu {...props} vertical />
          </View>
        </SidebarPanel>
        <View style={{ flex: 1, paddingVertical: 8 }}>{props.children}</View>
      </View>
    </View>
  )
}
