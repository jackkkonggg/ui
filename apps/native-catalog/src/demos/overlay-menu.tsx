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
): React.ComponentProps<typeof V.DropdownMenuContent>["side"] {
  return value === "top" ||
    value === "left" ||
    value === "bottom" ||
    value === "right"
    ? value
    : undefined
}
function alignment(
  value?: string
): React.ComponentProps<typeof V.DropdownMenuContent>["align"] {
  return value === "start" || value === "end" || value === "center"
    ? value
    : undefined
}
/** Menu rows from the shared fixtures, as the parts web composes: groups, separators, radio groups and submenus. */
function MenuRows({
  rows,
  path,
  checks,
  toggle,
  radios,
  choose,
}: {
  rows: readonly Row[]
  path: string
  checks: Record<string, boolean>
  toggle: (key: string, start: boolean) => void
  radios: Record<string, string>
  choose: (group: string, id: string) => void
}) {
  const p = V.usePalette()
  const out: React.ReactNode[] = []
  rows.forEach((row, index) => {
    const previous = rows[index - 1]
    if (index > 0 && row.group !== previous?.group)
      out.push(<V.DropdownMenuSeparator key={"separator-" + index} />)
    if (
      row.group &&
      row.group !== previous?.group &&
      !row.group.startsWith("#")
    )
      out.push(
        <V.DropdownMenuLabel key={"label-" + index}>
          {row.group}
        </V.DropdownMenuLabel>
      )
    // Consecutive radio rows share one radio group; the first of them renders it.
    if (
      row.radio &&
      previous?.radio === row.radio &&
      row.group === previous.group
    )
      return
    const id = path + "/" + row.label
    const icon = row.icon ? (
      <OverlayIcon
        name={row.icon}
        color={row.destructive ? p.destructive : p.foreground}
      />
    ) : row.inset ? (
      <View style={{ width: 12 }} />
    ) : null
    const shortcut = row.shortcut && (
      <V.DropdownMenuShortcut>{row.shortcut}</V.DropdownMenuShortcut>
    )
    if (row.radio) {
      const group = row.radio
      const members = rows
        .slice(index)
        .filter(
          (other, i, rest) =>
            other.radio === group &&
            rest.slice(0, i).every((before) => before.radio === group)
        )
      const start = members.find((member) => member.checked)
      out.push(
        <V.DropdownMenuRadioGroup
          key={id}
          value={radios[group] ?? (start && path + "/" + start.label)}
          onValueChange={(value) => choose(group, value)}
        >
          {members.map((member) => (
            <V.DropdownMenuRadioItem
              key={member.label}
              value={path + "/" + member.label}
              disabled={member.disabled}
            >
              {member.label}
            </V.DropdownMenuRadioItem>
          ))}
        </V.DropdownMenuRadioGroup>
      )
    } else if (row.children)
      out.push(
        <V.DropdownMenuSub key={id}>
          <V.DropdownMenuSubTrigger disabled={row.disabled}>
            {icon}
            {row.label}
          </V.DropdownMenuSubTrigger>
          <V.DropdownMenuSubContent>
            <MenuRows
              rows={row.children}
              path={id}
              checks={checks}
              toggle={toggle}
              radios={radios}
              choose={choose}
            />
          </V.DropdownMenuSubContent>
        </V.DropdownMenuSub>
      )
    else if (row.checked !== undefined) {
      const key = row.binding ?? id
      out.push(
        <V.DropdownMenuCheckboxItem
          key={id}
          disabled={row.disabled}
          checked={checks[key] ?? row.checked}
          onCheckedChange={() => toggle(key, row.checked ?? false)}
        >
          {icon}
          {row.label}
          {shortcut}
        </V.DropdownMenuCheckboxItem>
      )
    } else
      out.push(
        <V.DropdownMenuItem
          key={id}
          disabled={row.disabled}
          variant={row.destructive ? "destructive" : "default"}
        >
          {icon}
          {row.label}
          {shortcut}
        </V.DropdownMenuItem>
      )
  })
  return <>{out}</>
}
export function MenuExample({ name }: { name: keyof typeof menus }) {
  const [checks, setChecks] = useState<Record<string, boolean>>({}),
    [radios, setRadios] = useState<Record<string, string>>({})
  const context = name.startsWith("context-menu"),
    avatar = name === "dropdown-menu-avatar",
    grid = name === "context-menu-sides"
  const specs: readonly MenuSpec[] = menus[name]
  const content = (spec: MenuSpec) => (
    <V.DropdownMenuContent
      side={side(spec.side)}
      align={alignment(spec.align)}
      width={
        spec.width ?? (context ? 160 : name.startsWith("menubar") ? 200 : 144)
      }
    >
      <MenuRows
        rows={spec.items}
        path={spec.label}
        checks={checks}
        toggle={(key, start) =>
          setChecks((prev) => ({ ...prev, [key]: !(prev[key] ?? start) }))
        }
        radios={radios}
        choose={(group, id) => setRadios((prev) => ({ ...prev, [group]: id }))}
      />
    </V.DropdownMenuContent>
  )
  const regionLabel = (label: string) =>
    context && Platform.OS !== "macos"
      ? label.replace("Right click", "Long press")
      : label
  if (name.startsWith("menubar"))
    return (
      <V.Menubar>
        {specs.map((spec) => (
          <V.MenubarMenu key={spec.label}>
            <V.MenubarTrigger>{spec.label}</V.MenubarTrigger>
            {content(spec)}
          </V.MenubarMenu>
        ))}
      </V.Menubar>
    )
  if (context)
    return (
      <DemoFrame width={grid ? 384 : 320} gap={16}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 16 }}>
          {specs.map((spec) => (
            <View
              key={spec.label}
              style={{ flexBasis: grid ? "45%" : "100%", flexGrow: 1 }}
            >
              <V.ContextMenu>
                <V.ContextMenuTrigger
                  style={
                    grid
                      ? {
                          width: "100%",
                          height: undefined,
                          aspectRatio: 16 / 9,
                        }
                      : undefined
                  }
                >
                  {regionLabel(spec.label)}
                </V.ContextMenuTrigger>
                {content(spec)}
              </V.ContextMenu>
            </View>
          ))}
        </View>
      </DemoFrame>
    )
  if (avatar)
    return (
      <V.DropdownMenu>
        <V.DropdownMenuTrigger
          variant="ghost"
          aria-label={specs[0].label}
          style={{
            alignSelf: "center",
            width: 38,
            paddingHorizontal: 0,
            paddingVertical: 0,
            borderRadius: 19,
            justifyContent: "center",
          }}
        >
          <Image
            accessible={false}
            source={require("./assets/shadcn-color.jpg")}
            style={{ width: 32, height: 32, borderRadius: 16 }}
          />
        </V.DropdownMenuTrigger>
        {content(specs[0])}
      </V.DropdownMenu>
    )
  return (
    <V.DropdownMenu>
      <V.DropdownMenuTrigger style={{ alignSelf: "center" }}>
        {specs[0].label}
      </V.DropdownMenuTrigger>
      {content(specs[0])}
    </V.DropdownMenu>
  )
}
