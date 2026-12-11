import React, { useState } from "react"
import * as V from "@jackkkonggg/vega-native"
import { Image, Platform, View } from "react-native"
import Svg, { Path } from "react-native-svg"

import glyphs from "./glyphs.json"
import { DemoFrame } from "./layout"
import otherGlyphs from "./overlay-glyphs.json"
import menus from "./overlay-menus.json"

const paths: Readonly<Record<string, readonly string[]>> = {
  ...glyphs,
  ...otherGlyphs,
}
export function OverlayIcon({
  name,
  color,
  size = 16,
}: {
  name: string
  color?: string
  size?: number
}) {
  const palette = V.usePalette()
  return (
    <Svg accessible={false} viewBox="0 0 256 256" width={size} height={size}>
      {paths[name].map((d, i) => (
        <Path key={i} d={d} fill={color ?? palette.foreground} />
      ))}
    </Svg>
  )
}
type Row = {
  label: string
  icon?: string
  shortcut?: string
  group?: string
  disabled?: boolean
  destructive?: boolean
  checked?: boolean
  radio?: string
  binding?: string
  inset?: boolean
  children?: readonly Row[]
}
type MenuSpec = {
  label: string
  side?: string
  align?: string
  width?: number
  items: readonly Row[]
}
function side(
  value?: string
): React.ComponentProps<typeof V.DropdownMenu>["side"] {
  return value === "top" ||
    value === "left" ||
    value === "bottom" ||
    value === "right"
    ? value
    : undefined
}
function alignment(
  value?: string
): React.ComponentProps<typeof V.DropdownMenu>["align"] {
  return value === "start" || value === "end" || value === "center"
    ? value
    : undefined
}
export function MenuExample({ name }: { name: keyof typeof menus }) {
  const [checks, setChecks] = useState<Record<string, boolean>>({}),
    [radios, setRadios] = useState<Record<string, string>>({}),
    p = V.usePalette()
  function actions(rows: readonly Row[], path: string): V.MenuAction[] {
    return rows.map((item) => {
      const id = path + "/" + item.label,
        checkKey = item.binding ?? id,
        radio = item.radio
      const checked = radio
        ? radios[radio] === undefined
          ? item.checked
          : radios[radio] === id
        : (checks[checkKey] ?? item.checked)
      return {
        ...item,
        value: id,
        checked,
        checkRole: radio
          ? "radio"
          : item.checked !== undefined
            ? "checkbox"
            : undefined,
        icon: item.icon ? (
          <OverlayIcon
            name={item.icon}
            color={item.destructive ? p.destructive : p.foreground}
          />
        ) : item.inset ? (
          <View style={{ width: 12 }} />
        ) : undefined,
        children: item.children ? actions(item.children, id) : undefined,
        onSelect: radio
          ? () => setRadios((prev) => ({ ...prev, [radio]: id }))
          : item.checked !== undefined
            ? () =>
                setChecks((prev) => ({
                  ...prev,
                  [checkKey]: !(prev[checkKey] ?? item.checked),
                }))
            : undefined,
      }
    })
  }
  const context = name.startsWith("context-menu"),
    avatar = name === "dropdown-menu-avatar",
    grid = name === "context-menu-sides"
  const specs: readonly MenuSpec[] = menus[name]
  const items = specs.map((spec) => ({
    label:
      context && Platform.OS !== "macos"
        ? spec.label.replace("Right click", "Long press")
        : spec.label,
    side: side(spec.side),
    align: alignment(spec.align),
    menuWidth:
      spec.width ?? (context ? 160 : name.startsWith("menubar") ? 200 : 144),
    actions: actions(spec.items, spec.label),
  }))
  if (name.startsWith("menubar")) return <V.Menubar width={288} menus={items} />
  if (grid)
    return (
      <DemoFrame width={384} gap={16}>
        {[items.slice(0, 2), items.slice(2)].map((pair, i) => (
          <View key={i} style={{ flexDirection: "row", gap: 16 }}>
            {pair.map((spec) => (
              <View key={spec.label} style={{ flex: 1 }}>
                <V.ContextMenu
                  {...spec}
                  triggerStyle={{
                    width: "100%",
                    height: undefined,
                    aspectRatio: 16 / 9,
                  }}
                />
              </View>
            ))}
          </View>
        ))}
      </DemoFrame>
    )
  if (context) return <V.ContextMenu {...items[0]} />
  if (avatar)
    return (
      <V.DropdownMenu
        {...items[0]}
        bare
        triggerStyle={{
          alignSelf: "center",
          width: 38,
          height: 38,
          minHeight: 38,
          paddingHorizontal: 0,
          paddingVertical: 0,
          borderRadius: 19,
          justifyContent: "center",
        }}
        trigger={
          <Image
            accessible={false}
            source={require("./assets/shadcn-color.jpg")}
            style={{ width: 32, height: 32, borderRadius: 16 }}
          />
        }
      />
    )
  return <V.DropdownMenu {...items[0]} triggerStyle={{ alignSelf: "center" }} />
}
