import React, { useLayoutEffect, useState } from "react"
import { radii } from "@jackkkonggg/vega-tokens"
import { Animated, I18nManager, View } from "react-native"

import { Action } from "./action"
import type { Choice } from "./choices"
import { Button } from "./controls"
import { usePalette } from "./foundations"
import { motion, useReducedMotion } from "./motion"
import { OverlayBackground } from "./overlay-background"

type NavProps = {
  label: string
  items: readonly Choice[]
  value: string
  onValueChange: (next: string) => void
}
function SidebarLinks({ label, items, value, onValueChange }: NavProps) {
  return (
    <View accessibilityLabel={label} style={{ gap: 3 }}>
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
            <SidebarLinks {...props} />
          </View>
        </SidebarPanel>
        <View style={{ flex: 1, paddingVertical: 8 }}>{props.children}</View>
      </View>
    </View>
  )
}
