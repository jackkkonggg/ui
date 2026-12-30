"use client"

import type { ReactNode } from "react"
import {
  TabsIndicator,
  TabsList,
  Tabs as TabsRoot,
  TabsTab,
} from "@ui-sdk/react/tabs"
import { css, html } from "react-strict-dom"

import { useControlsHost } from "../host"
import { resolveStyles } from "../web-classes"
import {
  hasLine,
  TabFace,
  TabMark,
  TabMarkInPlace,
  tabsFace,
  type TabsLook,
} from "./tabs-face"
import type { RouteTabsProps, TabBarProps } from "./tabs.types"

export type * from "./tabs.types"

/** Web: the SDK moves focus and the selection along the shared bar, and measures where its mark stands. */
export function TabBar({
  label,
  testId,
  variant,
  value,
  items,
  onValueChange,
}: TabBarProps) {
  return (
    <Bar
      look={variant}
      label={label}
      testId={testId}
      value={value}
      ruled={hasLine(variant) ? "always" : undefined}
      onValueChange={onValueChange}
    >
      {items.map((item) => (
        <TabsTab
          key={item.value}
          value={item.value}
          data-testid={item.testId}
          {...resolveStyles([styles.tab, styles[variant]])}
        >
          <Face look={variant} selected={item.value === value}>
            {item.label}
          </Face>
        </TabsTab>
      ))}
    </Bar>
  )
}

/** Tabs that are links, so each opens in a new window as any link does. */
export function RouteTabs({
  label,
  testId,
  items,
  filter = false,
}: RouteTabsProps) {
  const { Link } = useControlsHost()
  return (
    <nav aria-label={label}>
      <Bar
        look="section"
        label={label}
        testId={testId}
        value={items.find((item) => item.current)?.href}
        ruled={filter ? undefined : "phone"}
        activation="manual"
      >
        {items.map((item) => (
          <TabsTab
            key={item.label}
            value={item.href}
            data-testid={item.testId}
            aria-label={item.accessibleLabel}
            aria-current={item.current ? (filter ? true : "page") : undefined}
            {...resolveStyles([styles.tab, styles.section])}
            render={<Link href={item.href} className="" children={undefined} />}
          >
            <Face look="section" selected={item.current} badge={item.badge}>
              {item.label}
            </Face>
          </TabsTab>
        ))}
      </Bar>
    </nav>
  )
}

function Bar({
  look,
  label,
  testId,
  value,
  ruled,
  activation,
  onValueChange,
  children,
}: {
  look: TabsLook
  label?: string
  testId?: string
  value: string | undefined
  ruled?: "always" | "phone"
  activation?: "manual"
  onValueChange?: (value: string) => void
  children: ReactNode
}) {
  const column = look === "rail"
  return (
    <html.div style={[tabsFace.bar(ruled), column && styles.fits]}>
      <TabsRoot
        value={value ?? null}
        orientation={column ? "vertical" : "horizontal"}
        activation={activation}
        onValueChange={(next) => {
          if (next !== null) onValueChange?.(next)
        }}
        {...resolveStyles([
          column ? styles.scrollsDown : styles.scrolls,
          tabsFace.scroller(look),
        ])}
      >
        <TabsList
          aria-label={label}
          data-testid={testId}
          {...resolveStyles(tabsFace.list(look))}
        >
          {children}
          {/* The SDK writes the chosen tab's box on this element; it has none of its own. */}
          <TabsIndicator {...resolveStyles([styles.indicator])}>
            <TabMark
              look={look}
              style={[styles.mark, hasLine(look) ? styles.wide : styles.whole]}
            />
          </TabsIndicator>
        </TabsList>
      </TabsRoot>
    </html.div>
  )
}

function Face({
  selected,
  ...props
}: {
  look: TabsLook
  selected: boolean
  badge?: ReactNode
  children: ReactNode
}) {
  return (
    <TabFace
      {...props}
      selected={selected}
      mark={
        selected && <TabMarkInPlace look={props.look} style={styles.inPlace} />
      }
    />
  )
}

/** Around the mark: the SDK's element, once it has measured the chosen tab. */
const MEASURED = ":is([data-visible] > *)"
/**
 * A list whose own mark is on its way. It ends in the attribute `TabMarkInPlace` carries: after `:has()`, a bare `*` here
 * makes Chromium restyle everything below any element a `:has()` rule looks at.
 */
const TRAVELLING =
  ':is([role="tablist"]:has(> [data-visible]) :where([data-in-place]))'

const styles = css.create({
  fits: { flexShrink: 1, minHeight: 0 },
  scrolls: { overflowX: "auto", overflowY: "hidden", minWidth: 0 },
  scrollsDown: { overflowY: "auto", minHeight: 0 },
  tab: { display: "flex", flexShrink: 0, outlineStyle: "none" },
  section: { flexGrow: 0 },
  panel: { flexGrow: 0 },
  strip: { flexGrow: 0 },
  segments: { flexGrow: 1, flexShrink: 1, flexBasis: "0%" },
  rail: { width: "100%" },
  indicator: { display: "contents" },
  mark: {
    opacity: { default: 0, [MEASURED]: 1 },
  },
  wide: {
    width: "var(--active-tab-width)",
    transform: "translateX(var(--active-tab-left))",
  },
  whole: {
    top: 0,
    width: "var(--active-tab-width)",
    height: "var(--active-tab-height)",
    transform:
      "translateX(var(--active-tab-left)) translateY(var(--active-tab-top))",
  },
  inPlace: { display: { default: "block", [TRAVELLING]: "none" } },
})
