import { useRef, useState, type ReactNode } from "react"
import {
  recordPress,
  useTabList,
  useTabStop,
  type TabList,
} from "@jackkkonggg/vega-native/controls"
import { Pressable, ScrollView, StyleSheet, View } from "react-native"
import { css, html } from "react-strict-dom"

import { useControlsHost } from "../host.native"
import { IconContext } from "../icon-context"
import { tabs as recipe } from "../recipes"
import { useStill } from "../still"
import { colors } from "../values.css"
import { hasLine, TabFace, TabMark, tabsFace, type TabsLook } from "./tabs-face"
import type { RouteTabsProps, TabBarProps } from "./tabs.types"

export type * from "./tabs.types"

type Tab = Readonly<{
  value: string
  label: ReactNode
  /** The words a script or a test finds the tab by, where its label is drawn. */
  name?: string
  badge?: ReactNode
  testId?: string
  focusOnPress?: boolean
}>

/** React Native: the library's row of tabs (`useTabList`) around the shared bar. */
export function TabBar({ variant, items, ...props }: TabBarProps) {
  return (
    <Bar
      {...props}
      look={variant}
      ruled={hasLine(variant) ? "always" : undefined}
      items={items.map((item) => ({
        ...item,
        name: typeof item.label === "string" ? item.label : undefined,
      }))}
    />
  )
}

export function RouteTabs({
  label,
  testId,
  items,
  filter = false,
  previous,
}: RouteTabsProps) {
  const { useNavigate } = useControlsHost()
  const navigate = useNavigate()
  return (
    <Bar
      look="section"
      label={label}
      testId={testId}
      value={items.find((item) => item.current)?.href}
      ruled={filter ? undefined : "phone"}
      previous={previous}
      routes
      items={items.map((item) => ({
        value: item.href,
        label: item.label,
        name: item.accessibleLabel ?? item.label,
        badge: item.badge,
        testId: item.testId,
      }))}
      onValueChange={navigate}
    />
  )
}

function Bar({
  look,
  label,
  testId,
  value,
  ruled,
  previous,
  routes = false,
  items,
  onValueChange,
}: {
  look: TabsLook
  label?: string
  testId?: string
  value: string | undefined
  ruled?: "always" | "phone"
  previous?: string
  /** Each tab is a page's address: arrows move the focus alone. */
  routes?: boolean
  items: readonly Tab[]
  onValueChange: (value: string) => void
}) {
  const { useTouch } = useControlsHost()
  const touch = useTouch()
  const still = useStill()
  const strip = useRef<ScrollView>(null)
  const column = look === "rail"
  const roomy = tabsFace.scroller(look) !== null
  const { keys, list, active, from, scroller } = useTabList({
    value,
    select: (next) => {
      if (next !== value) onValueChange(next)
    },
    orientation: column ? "vertical" : "horizontal",
    activation: routes ? "manual" : "automatic",
    previousValue: previous,
    strip,
    inset: roomy ? 2 * recipe.ringRoom : 0,
  })
  // Placed where the bar it replaced had its line, the mark sets off once it is on screen.
  const [departed, setDeparted] = useState(previous === undefined)
  const place = departed ? active : (from ?? active)
  const tablist = (
    <View
      {...keys}
      accessibilityRole="tablist"
      accessibilityLabel={label}
      testID={testId}
      style={column ? undefined : styles.fills}
    >
      <html.div style={tabsFace.list(look, touch)}>
        {place && (
          <View
            pointerEvents="none"
            style={StyleSheet.absoluteFill}
            onLayout={departed ? undefined : () => setDeparted(true)}
          >
            <TabMark
              look={look}
              still={still}
              testId={testId && `${testId}-indicator`}
              style={
                hasLine(look)
                  ? marks.line(`${place.width}px`, `translateX(${place.x}px)`)
                  : marks.plate(
                      `${place.width}px`,
                      `${place.height}px`,
                      `translateX(${place.x}px) translateY(${place.y}px)`
                    )
              }
            />
          </View>
        )}
        {items.map((item) => (
          <TabButton
            key={item.value}
            item={{
              ...item,
              testId: item.testId ?? (testId && `${testId}-${item.value}`),
            }}
            list={list}
            look={look}
            selected={item.value === value}
            touch={touch}
            route={routes}
          />
        ))}
      </html.div>
    </View>
  )
  return (
    <html.div style={[tabsFace.bar(ruled), column && hosts.fits]}>
      {column ? (
        <ScrollView style={styles.column}>{tablist}</ScrollView>
      ) : look === "segments" ? (
        tablist
      ) : (
        <ScrollView
          ref={strip}
          {...scroller}
          horizontal
          showsHorizontalScrollIndicator={false}
          style={[styles.row, roomy && styles.roomy]}
          contentContainerStyle={[styles.content, roomy && styles.roomyContent]}
        >
          {tablist}
        </ScrollView>
      )}
    </html.div>
  )
}

function TabButton({
  item,
  list,
  look,
  selected,
  touch,
  route,
}: {
  item: Tab
  list: TabList
  look: TabsLook
  selected: boolean
  touch: boolean
  route: boolean
}) {
  const { useLink } = useControlsHost()
  const link = useLink(item.value)
  const { value, focusOnPress } = item
  const { onPress, onBlur, ...stop } = useTabStop(list, { value, focusOnPress })
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  // A click gives the tab the keyboard too, at once or a frame later, and that draws no ring.
  const clicked = useRef(false)
  const ready = route ? link.onIntent : undefined
  return (
    <Pressable
      {...stop}
      accessibilityRole="tab"
      accessibilityLabel={item.name}
      accessibilityState={{ selected }}
      testID={item.testId}
      onHoverIn={() => {
        setHovered(true)
        ready?.()
      }}
      onHoverOut={() => {
        clicked.current = false
        setHovered(false)
      }}
      onFocus={() => {
        setFocused(!clicked.current)
        ready?.()
      }}
      onBlur={() => {
        clicked.current = false
        setFocused(false)
        onBlur()
      }}
      onPress={(event) => {
        clicked.current = !recordPress(event)
        onPress()
      }}
      style={[
        styles.tab,
        look === "segments" && styles.equal,
        look === "rail" && styles.wide,
      ]}
    >
      <IconContext
        value={{
          color:
            selected || hovered ? colors.foreground : colors.mutedForeground,
        }}
      >
        <TabFace
          look={look}
          selected={selected}
          hovered={hovered}
          focused={focused}
          touch={touch}
          badge={item.badge}
        >
          {item.label}
        </TabFace>
      </IconContext>
    </Pressable>
  )
}

const marks = css.create({
  line: (width: string, transform: string) => ({ width, transform }),
  plate: (width: string, height: string, transform: string) => ({
    top: 0,
    width,
    height,
    transform,
  }),
})

const hosts = css.create({ fits: { flexShrink: 1, minHeight: 0 } })

const styles = StyleSheet.create({
  fills: { flexGrow: 1 },
  column: { flexGrow: 0, flexShrink: 1 },
  row: { flexGrow: 0 },
  content: { flexGrow: 1 },
  roomy: { marginHorizontal: -recipe.ringRoom },
  roomyContent: { paddingHorizontal: recipe.ringRoom },
  tab: { cursor: "pointer", flexShrink: 0 },
  equal: { flexGrow: 1, flexShrink: 1, flexBasis: 0 },
  wide: { width: "100%" },
})
