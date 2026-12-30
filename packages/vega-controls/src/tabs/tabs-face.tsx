import type { ComponentProps, ReactNode } from "react"
import { css, html } from "react-strict-dom"

import { FocusRing } from "../focus-ring"
import { layers } from "../layers"
import { motion } from "../motion.css"
import { roles } from "../text"
import { colors, media, sizes, tints } from "../values.css"
import type { TabBarVariant } from "./tabs.types"

export type TabsLook = TabBarVariant

type Style = ComponentProps<typeof html.div>["style"]

/** Whether the chosen tab is underlined, rather than standing on a plate. */
export function hasLine(look: TabsLook) {
  return look === "section" || look === "panel"
}

/**
 * Every tab bar as it looks and moves. A host puts these on the elements it has to own (the bar, its scroller, the
 * list) and draws a `TabFace` in each tab it makes focusable and one `TabMark` in the list.
 */
export const tabsFace = {
  /** The bar around the scroller; it holds the hairline, which the scroller's extra room must not widen. */
  bar: (ruled?: "always" | "phone") => [
    bar.root,
    ruled === "always" && bar.ruled,
    ruled === "phone" && bar.ruledOnPhone,
  ],
  /** Room for a ring round the first and the last name, in the page's own margin. */
  scroller: (look: TabsLook) => (look === "section" ? bar.roomy : null),
  list: (look: TabsLook, touch = false) => [
    list.root,
    hasLine(look) ? lists.line : lists.plate,
    look === "panel" && lists.panel,
    look === "rail" && lists.rail,
    look === "strip" && lists.fills,
    touch && hasLine(look) && lists.lineTouch,
  ],
}

/** One tab: its padding, its name in the colour of its state, and the keyboard's ring. It fills the element around it. */
export function TabFace({
  look,
  selected,
  hovered = false,
  focused,
  touch = false,
  badge,
  style,
  mark,
  children,
}: {
  look: TabsLook
  selected: boolean
  /** A host without `:hover` says so. */
  hovered?: boolean
  /** Left out in a browser, which shows the ring itself. */
  focused?: boolean
  touch?: boolean
  badge?: ReactNode
  style?: Style
  /** Stands in for the travelling mark until that one knows where the tab is. */
  mark?: ReactNode
  children: ReactNode
}) {
  const line = hasLine(look)
  return (
    <html.div
      data-moves=""
      style={[
        roles.label,
        tab.root,
        line ? tab.onLine : tab.onPlate,
        look === "panel" && tab.inPanel,
        line && touch && tab.lowered,
        look === "rail" && tab.inRail,
        touch &&
          !line &&
          (look === "rail" ? tab.inRailTouch : tab.onPlateTouch),
        selected || hovered ? tab.lit : tab.rest,
        style,
      ]}
    >
      {mark}
      <html.div style={[tab.name, look === "rail" && tab.wraps]}>
        {typeof children === "string" ? (
          <html.span>{children}</html.span>
        ) : (
          children
        )}
        {line && (
          <html.div style={[layers.inert, tab.ringBox]}>
            <FocusRing visible={focused} />
          </html.div>
        )}
        {badge !== undefined && badge !== null && (
          <html.div style={tab.badge}>{badge}</html.div>
        )}
      </html.div>
      {!line && <FocusRing visible={focused} />}
    </html.div>
  )
}

/**
 * The mark of the chosen tab: a line under it or the plate it stands on. It travels on `ui` and takes its new width on
 * `snap`. The host's `style` puts it over the tab's box: a width and height, moved by `transform`.
 */
export function TabMark({
  look,
  still = false,
  testId,
  style,
}: {
  look: TabsLook
  /** Moves at once: the keyboard chose the tab. */
  still?: boolean
  testId?: string
  style?: Style
}) {
  return (
    <html.div
      data-moves=""
      data-testid={testId}
      style={[
        layers.inert,
        mark.travels,
        markLook(look),
        still && mark.still,
        style,
      ]}
    />
  )
}

/** The same mark in place inside its tab, for before the travelling one can stand there. */
export function TabMarkInPlace({
  look,
  style,
}: {
  look: TabsLook
  style?: Style
}) {
  return (
    <html.div
      data-in-place=""
      style={[
        layers.inert,
        markLook(look),
        hasLine(look) ? mark.under : mark.behind,
        style,
      ]}
    />
  )
}

function markLook(look: TabsLook) {
  return hasLine(look) ? mark.line : mark.plate
}

/** An empty bar of the same height, while a bar's code or its tabs are on their way. */
export function TabBarSpace({ look }: { look: TabsLook }) {
  return (
    <html.div
      aria-hidden
      style={tabsFace.bar(hasLine(look) ? "always" : undefined)}
    >
      <html.div style={tabsFace.list(look)} />
    </html.div>
  )
}

const bar = css.create({
  root: {
    display: "flex",
    flexDirection: "column",
    flexShrink: 0,
    minWidth: 0,
    maxWidth: "100%",
  },
  ruled: {
    borderBottomWidth: "1px",
    borderBottomStyle: "solid",
    borderBottomColor: colors.border,
  },
  ruledOnPhone: {
    borderBottomWidth: { default: "1px", [media.smUp]: 0 },
    borderBottomStyle: "solid",
    borderBottomColor: colors.border,
  },
  roomy: {
    marginInlineStart: `-${sizes.tabsRingRoom}`,
    marginInlineEnd: `-${sizes.tabsRingRoom}`,
    paddingInlineStart: sizes.tabsRingRoom,
    paddingInlineEnd: sizes.tabsRingRoom,
  },
})

const list = css.create({
  root: {
    position: "relative",
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "row",
    alignItems: "stretch",
    isolation: "isolate",
  },
})

const lists = css.create({
  line: {
    height: {
      default: sizes.tabsHeight,
      [media.coarse]: sizes.tabsTouchHeight,
    },
    paddingBottom: sizes.tabsFoot,
    gap: {
      default: sizes.tabsPhoneGap,
      [media.narrow]: sizes.tabsNarrowGap,
      [media.smUp]: sizes.tabsGap,
    },
  },
  /** Fingers, where no media query says so. */
  lineTouch: { height: sizes.tabsTouchHeight },
  panel: {
    height: {
      default: sizes.tabsPanelHeight,
      [media.coarse]: sizes.tabsTouchHeight,
    },
    minWidth: "100%",
    paddingInlineStart: sizes.tabsPanelInset,
    paddingInlineEnd: sizes.tabsPanelInset,
    gap: sizes.tabsPhoneGap,
  },
  plate: { padding: sizes.tabsPlateInset, backgroundColor: colors.muted },
  fills: { minWidth: "100%" },
  /** It stands on a panel with a fill of its own, where a plate would end halfway down. */
  rail: {
    flexDirection: "column",
    rowGap: sizes.tabsRailGap,
    width: "100%",
    backgroundColor: "transparent",
  },
})

const tab = css.create({
  root: {
    position: "relative",
    zIndex: 1,
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "row",
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    whiteSpace: "nowrap",
    fontSize: sizes.tabsFontSize,
    lineHeight: sizes.tabsFontLineHeight,
    transitionProperty: "color",
    transitionDuration: motion.snapDuration,
    transitionTimingFunction: motion.easeOut,
  },
  rest: {
    color: { default: colors.mutedForeground, ":hover": colors.foreground },
  },
  lit: { color: colors.foreground },
  onLine: {
    paddingTop: { default: 0, [media.coarse]: sizes.tabsTop },
    paddingInlineStart: sizes.tabsPaddingX,
    paddingInlineEnd: sizes.tabsPaddingX,
  },
  lowered: { paddingTop: sizes.tabsTop, alignItems: "center" },
  /** Its names hang from the panel's edge, as far down as the panel's content stands in from its sides. */
  inPanel: {
    paddingTop: {
      default: sizes.tabsPanelInset,
      [media.coarse]: sizes.tabsTop,
    },
    alignItems: { default: "flex-start", [media.coarse]: "center" },
  },
  onPlate: {
    minHeight: {
      default: sizes.tabsPlateTabHeight,
      [media.coarse]: sizes.tabsPlateTouchTabHeight,
    },
    paddingInlineStart: sizes.tabsPlateTabPaddingX,
    paddingInlineEnd: sizes.tabsPlateTabPaddingX,
  },
  inRailTouch: { minHeight: sizes.tabsRailTouchTabHeight },
  onPlateTouch: { minHeight: sizes.tabsPlateTouchTabHeight },
  inRail: {
    minHeight: {
      default: sizes.tabsRailTabHeight,
      [media.coarse]: sizes.tabsRailTouchTabHeight,
    },
    justifyContent: "flex-start",
    paddingTop: sizes.tabsPlateInset,
    paddingBottom: sizes.tabsPlateInset,
    whiteSpace: "normal",
    textAlign: "start",
  },
  /** One line of words, whatever a label brings: the ring of a line bar stands round it. */
  name: {
    height: sizes.tabsFontLineHeight,
    position: "relative",
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
  },
  /** A rail's names may take a second line. */
  wraps: { height: "auto" },
  ringBox: {
    position: "absolute",
    top: `-${sizes.tabsRingY}`,
    bottom: `-${sizes.tabsRingY}`,
    left: `-${sizes.tabsRingX}`,
    right: `-${sizes.tabsRingX}`,
  },
  badge: {
    display: "flex",
    alignItems: "center",
    position: { default: "relative", [media.smUp]: "absolute" },
    top: { default: "auto", [media.smUp]: 0 },
    bottom: { default: "auto", [media.smUp]: 0 },
    left: { default: "auto", [media.smUp]: "100%" },
    marginInlineStart: {
      default: sizes.tabsBadgeInlineGap,
      [media.smUp]: sizes.tabsBadgeGap,
    },
  },
})

const mark = css.create({
  travels: {
    position: "absolute",
    left: 0,
    transitionProperty: "transform, width, height",
    transitionDuration: `${motion.uiDuration}, ${motion.snapDuration}, ${motion.snapDuration}`,
    transitionTimingFunction: motion.easeOut,
  },
  still: { transitionDuration: "0s" },
  line: {
    bottom: 0,
    height: sizes.tabsLineHeight,
    backgroundColor: colors.foreground,
  },
  plate: {
    boxSizing: "border-box",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: colors.input,
    backgroundColor: tints.tabPlate,
  },
  under: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: `-${sizes.tabsFoot}`,
  },
  behind: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: -1,
  },
})
