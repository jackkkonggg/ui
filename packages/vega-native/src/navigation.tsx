import React, { useEffect, useLayoutEffect, useRef, useState } from "react"
import { radii } from "@jackkkonggg/vega-tokens"
import {
  accordionLocked,
  accordionToggle,
} from "@jackkkonggg/vega-ui/accordion"
import { carouselKey, carouselKeys } from "@jackkkonggg/vega-ui/carousel"
import { clamp, wrap } from "@ui-sdk/core/number"
import { Animated, I18nManager, Platform, ScrollView, View } from "react-native"

import { Action } from "./action"
import type { Choice } from "./choices"
import { Button } from "./controls"
import { useDirection } from "./direction"
import { Separator } from "./display"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "./dropdown-menu"
import { Icon, Text, usePalette } from "./foundations"
import { keyboardProps } from "./keys"
import { motion, useReducedMotion } from "./motion"
import { DisclosureCaret, DisclosurePanel } from "./motion-parts"
import { OverlayBackground } from "./overlay-background"
import { PanelMenu, type PanelMenuProps } from "./panel-menu"

export function Collapsible({
  title,
  children,
  disabled = false,
  underlineOnHover = false,
  open,
  defaultOpen = false,
  onOpenChange,
}: {
  title: string
  disabled?: boolean
  underlineOnHover?: boolean
  children: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (next: boolean) => void
}) {
  const [local, set] = useState(defaultOpen),
    [hovered, setHovered] = useState(false),
    expanded = open ?? local
  const palette = usePalette()
  return (
    <View>
      <Action
        style={{
          minHeight: underlineOnHover ? 54 : 48,
          paddingHorizontal: 0,
          paddingVertical: underlineOnHover ? 16 : 12,
          ...(underlineOnHover ? { backgroundColor: "transparent" } : {}),
        }}
        onHoverIn={underlineOnHover ? () => setHovered(true) : undefined}
        onHoverOut={underlineOnHover ? () => setHovered(false) : undefined}
        disabled={disabled}
        // As on web, a disabled trigger keeps focus and ignores presses.
        focusableWhenDisabled
        accessibilityState={{ expanded }}
        accessibilityLabel={title}
        onPress={() => {
          set(!expanded)
          onOpenChange?.(!expanded)
        }}
      >
        <Text
          accessible={false}
          type="label"
          style={{
            flex: 1,
            ...(underlineOnHover
              ? ({
                  lineHeight: 20,
                  textDecorationLine: hovered ? "underline" : "none",
                } as const)
              : {}),
          }}
        >
          {title}
        </Text>
        <DisclosureCaret open={expanded}>
          <Icon
            name="caret-down"
            color={palette["muted-foreground"]}
            size={16}
          />
        </DisclosureCaret>
      </Action>
      <DisclosurePanel open={expanded}>
        <View style={{ paddingBottom: 16 }}>{children}</View>
      </DisclosurePanel>
    </View>
  )
}
/**
 * Open state follows the shared Accordion model: one item open at a time unless `multiple`, and the open item can close
 * unless `collapsible` is off, in which case its trigger reads as disabled. Disabled triggers keep focus but ignore
 * presses. Enter and Space press the focused trigger, and no other key does anything, as on web.
 */
export function Accordion({
  items,
  multiple = false,
  collapsible = true,
  disabled = false,
  value,
  defaultValue = [],
  onValueChange,
}: {
  items: readonly {
    id: string
    title: string
    content: React.ReactNode
    disabled?: boolean
  }[]
  multiple?: boolean
  collapsible?: boolean
  disabled?: boolean
  value?: string[]
  defaultValue?: readonly string[]
  onValueChange?: (value: string[]) => void
}) {
  const [own, set] = useState<string[]>(() => [
    ...(multiple ? defaultValue : defaultValue.slice(0, 1)),
  ])
  const open = value ?? own
  const options = { multiple, collapsible }
  return (
    <View>
      {items.map((item, index) => (
        <View key={item.id}>
          <Collapsible
            title={item.title}
            disabled={
              disabled ||
              item.disabled ||
              accordionLocked(open, item.id, options)
            }
            underlineOnHover
            open={open.includes(item.id)}
            onOpenChange={() => {
              const next = accordionToggle(open, item.id, options)
              if (!next) return
              if (value === undefined) set(next)
              onValueChange?.(next)
            }}
          >
            {item.content}
          </Collapsible>
          {index < items.length - 1 && <Separator />}
        </View>
      ))}
    </View>
  )
}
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
export function Carousel({
  slides,
  loop = false,
  "aria-label": label = "Slides",
  page,
  onPageChange,
  orientation = "horizontal",
  slidesPerView = 1,
  gap = 4,
  viewportHeight = 270,
}: {
  slides: readonly { id: string; content: React.ReactNode }[]
  loop?: boolean
  "aria-label"?: string
  page?: number
  onPageChange?: (page: number) => void
  orientation?: "horizontal" | "vertical"
  slidesPerView?: number
  gap?: number
  viewportHeight?: number
}) {
  const [local, setLocal] = useState(1),
    [width, resize] = useState(0)
  const ref = useRef<ScrollView>(null),
    reduce = useReducedMotion()
  const direction = useDirection()
  const vertical = orientation === "vertical"
  const visible = clamp(
    Math.floor(slidesPerView),
    1,
    Math.max(1, slides.length)
  )
  const end = Math.max(1, slides.length - visible + 1)
  const current = clamp(page ?? local, 1, end)
  const extent = (vertical ? viewportHeight : width) / visible
  const previous = useRef({ extent: 0, vertical })
  const settle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(settle.current), [])
  useEffect(() => {
    if (!extent) return
    const offset = (current - 1) * extent
    const animated =
      previous.current.extent === extent &&
      previous.current.vertical === vertical &&
      !reduce
    clearTimeout(settle.current)
    previous.current = { extent, vertical }
    ref.current?.scrollTo(
      vertical ? { y: offset, animated } : { x: offset, animated }
    )
  }, [current, extent, vertical, reduce])
  function move(next: number) {
    const n = loop ? wrap(next, 1, end + 1) : clamp(next, 1, end)
    if (n === current) return
    setLocal(n)
    onPageChange?.(n)
  }
  function sync(offset: { x: number; y: number }) {
    clearTimeout(settle.current)
    if (extent)
      move(
        clamp(1 + Math.round((vertical ? offset.y : offset.x) / extent), 1, end)
      )
  }
  if (!slides.length) return null
  return (
    <View
      accessibilityLabel={label}
      style={{
        flexDirection: vertical ? "column" : "row",
        alignItems: "center",
        gap: 16,
      }}
      {...keyboardProps([...carouselKeys(orientation)], (key) => {
        // Keys follow the shared Carousel model, as on web: Home and End jump, and the arrows follow reading direction.
        const next = carouselKey(current, key, {
          count: end,
          loop,
          orientation,
          direction,
        })
        if (next !== undefined) move(next)
      })}
    >
      <Button
        size="icon-sm"
        variant="outline"
        style={{ borderRadius: 16, alignSelf: "center" }}
        aria-label="Previous slide"
        disabled={end === 1 || (!loop && current === 1)}
        onClick={() => move(current - 1)}
      >
        <Icon name={vertical ? "caret-up" : "caret-left"} />
      </Button>
      <View
        style={
          vertical
            ? { width: "100%", height: viewportHeight }
            : { flex: 1, minWidth: 0 }
        }
        onLayout={(e) => resize(e.nativeEvent.layout.width)}
      >
        {width > 0 && (
          <ScrollView
            ref={ref}
            horizontal={!vertical}
            snapToInterval={extent}
            decelerationRate="fast"
            showsHorizontalScrollIndicator={false}
            showsVerticalScrollIndicator={false}
            scrollEventThrottle={32}
            onScroll={
              Platform.OS === "macos"
                ? (e) => {
                    const offset = { ...e.nativeEvent.contentOffset }
                    clearTimeout(settle.current)
                    settle.current = setTimeout(() => sync(offset), 120)
                  }
                : undefined
            }
            onMomentumScrollEnd={(e) => sync(e.nativeEvent.contentOffset)}
            onScrollEndDrag={(e) => {
              if (
                !(vertical
                  ? e.nativeEvent.velocity?.y
                  : e.nativeEvent.velocity?.x)
              )
                sync(e.nativeEvent.contentOffset)
            }}
          >
            {slides.map((slide) => (
              <View
                key={slide.id}
                style={{
                  width: vertical ? width : extent,
                  height: vertical ? extent : undefined,
                  padding: gap / 2,
                  justifyContent: "center",
                }}
              >
                {slide.content}
              </View>
            ))}
          </ScrollView>
        )}
      </View>
      <Button
        size="icon-sm"
        variant="outline"
        style={{ borderRadius: 16, alignSelf: "center" }}
        aria-label="Next slide"
        disabled={end === 1 || (!loop && current === end)}
        onClick={() => move(current + 1)}
      >
        <Icon name={vertical ? "caret-down" : "caret-right"} />
      </Button>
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
