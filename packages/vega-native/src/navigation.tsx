import React, { useState } from "react"
import { Animated, I18nManager, View } from "react-native"

import { Action } from "./action"
import type { Choice } from "./choices"
import { Button } from "./controls"
import { usePalette } from "./foundations"
import { motion } from "./motion"
import { usePanelPresence } from "./motion-parts"
import { OverlayBackground } from "./overlay-background"
import { useControlRadii } from "./radius"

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
  const { value: panelWidth, present } = usePanelPresence(
    !covered,
    target,
    motion.ui
  )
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
          display: present ? "flex" : "none",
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
  const radii = useControlRadii()
  const [open, set] = useState(true),
    [available, resize] = useState(0),
    p = usePalette()
  return (
    <View style={{ gap: 6 }}>
      <Button
        accessibilityState={{ expanded: open }}
        onClick={() => set(!open)}
        labelSet={{
          value: open ? "Hide sidebar" : "Show sidebar",
          labels: ["Hide sidebar", "Show sidebar"],
        }}
      />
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
