import { useRef, useState, type ReactNode, type RefObject } from "react"
import { Pressable, StyleSheet, View } from "react-native"

import { useControlsHost, type PanelKey } from "../host.native"
import { notePress } from "../key-press.native"
import { createTypeahead } from "../list-keys"
import { createTimer, measureInLayer } from "../measure.native"
import { useOpenState } from "../open-state"
import type { OverlayAlign, OverlaySide } from "../overlay.types"
import { placeAnchored, placeBeside, type Size } from "../placement"
import {
  createListClaim,
  ListPanel,
  PopupPanel,
  type PopupExit,
  type PopupPlace,
} from "../popup/popup.native"
import { usePresence } from "../presence"
import { menu as recipe, popup } from "../recipes"
import {
  menuHoverWait,
  menuKey,
  menuLevel,
  menuPointAt,
  menuPointAway,
  type MenuPath,
} from "./menu-model"
import { hasGlyphs, MenuRowFace, MenuStaticEntry } from "./menu-row"
import { MenuSheet } from "./menu-sheet"
import type {
  MenuEntry,
  MenuItemEntry,
  MenuProps,
  MenuSubmenuEntry,
} from "./menu.types"

export type * from "./menu.types"

/**
 * React Native: the menu in the window's overlay layer. It holds the keyboard while open (`menuKey`), opens a submenu
 * beside its row, and gives the keyboard back to its trigger as it closes.
 */
export function Menu({
  label,
  trigger,
  items,
  side = "bottom",
  align = "start",
  ...openState
}: MenuProps) {
  const { useCompact, useOverlay, OverlayPortal } = useControlsHost()
  const [open, setOpen] = useOpenState(openState)
  const compact = useCompact()
  const { area } = useOverlay()
  const presence = usePresence(open && !compact)
  const anchor = useRef<View>(null)
  return (
    <View ref={anchor} collapsable={false} style={styles.slot}>
      {trigger({ open, onPress: () => setOpen(!open) })}
      {compact ? (
        <MenuSheet
          headed
          label={label}
          items={items}
          open={open}
          onOpenChange={setOpen}
        />
      ) : (
        presence.mounted && (
          <OverlayPortal>
            <MenuLayer
              {...{ label, items, anchor, area, side, align }}
              leaving={presence.leaving}
              onExited={presence.exited}
              onClose={() => setOpen(false)}
            />
          </OverlayPortal>
        )
      )}
    </View>
  )
}

/** How many submenu levels `items` holds below it. */
function nesting(items: readonly MenuEntry[]): number {
  return Math.max(
    0,
    ...items.map((entry) =>
      entry.kind === "submenu" ? 1 + nesting(entry.items) : 0
    )
  )
}

function MenuLayer({
  label,
  items,
  anchor,
  area,
  side,
  align,
  leaving,
  onExited,
  onClose,
}: PopupExit & {
  label: string
  items: readonly MenuEntry[]
  anchor: RefObject<View | null>
  area: RefObject<View | null>
  side: OverlaySide
  align: OverlayAlign
  onClose: () => void
}) {
  const { useOverlay, useNavigate, useCloseOnNavigation } = useControlsHost()
  const { frame, log, claimFocus } = useOverlay()
  const navigate = useNavigate()
  const [path, setPath] = useState<MenuPath>([null])
  const [place, setPlace] = useState<PopupPlace | null>(null)
  const [typeahead] = useState(() => createTypeahead())
  const [claim] = useState(() => createListClaim(claimFocus))
  const [hover] = useState(createTimer)
  // Each row's view by level and index, measured when its submenu opens beside it.
  const [rows] = useState(() => new Map<string, View>())

  async function placeMenu(panel: Size) {
    const measured = await measureInLayer(
      anchor.current,
      frame.current,
      area.current ?? frame.current
    )
    if (measured === null) return
    const placed = placeAnchored({
      ...measured,
      panel,
      side,
      align,
      gap: recipe.offset,
      margin: popup.margin,
    })
    setPlace(placed)
    log(`menu ${label} placed ${placed.side}`)
  }

  function move(next: MenuPath) {
    if (
      leaving ||
      (next.length === path.length &&
        next.every((index, depth) => index === path[depth]))
    )
      return
    const depth = next.length - 1
    const entry = menuLevel(items, next, depth)[next[depth] ?? -1]
    log(
      `menu ${label} highlight ${depth}:${entry?.kind === "item" || entry?.kind === "submenu" ? entry.label : "none"}`
    )
    setPath(next)
  }

  function leave(how: string) {
    hover.cancel()
    claim.release()
    log(`menu ${label} ${how}`)
    onClose()
  }
  function close(how: string) {
    if (!leaving) leave(`close ${how}`)
  }
  const closeOnNavigation = useCloseOnNavigation(() => close("navigation"))

  function choose(entry: MenuItemEntry) {
    if (leaving || entry.disabled === true) return
    leave(`chose ${entry.label}`)
    if (entry.href === undefined) entry.onSelect()
    else {
      entry.beforeNavigate?.()
      navigate?.(entry.href)
    }
  }

  function onKey(key: PanelKey) {
    if (leaving) return
    hover.cancel()
    log(`menu ${label} key ${key.shiftKey === true ? "Shift+" : ""}${key.key}`)
    const outcome = menuKey(items, path, key, typeahead)
    if (outcome.close !== undefined) close(outcome.close)
    else if (outcome.choose !== undefined) choose(outcome.choose)
    else move(outcome.path)
  }

  const level: LevelProps = {
    path,
    rows,
    onPoint: (depth, index) => {
      hover.cancel()
      const next = menuPointAt(items, path, depth, index)
      if (next === path) return
      const wait = menuHoverWait(path, next, depth)
      // The row lights at once unless another row's submenu is open and the pointer may be on its way there.
      if (wait !== "leaving") move(next.slice(0, depth + 1))
      if (wait !== null) hover.schedule(HOVER_MS[wait], () => move(next))
    },
    onAway: (depth, index) => {
      hover.cancel()
      move(menuPointAway(path, depth, index))
    },
    onPress: (depth, index) => {
      notePress(false)
      const entry = menuLevel(items, path, depth)[index]
      hover.cancel()
      if (entry?.kind === "item") choose(entry)
      else move(menuPointAt(items, path, depth, index))
    },
  }

  return (
    <View
      ref={closeOnNavigation}
      style={StyleSheet.absoluteFill}
      pointerEvents={leaving ? "none" : "auto"}
    >
      <ListPanel
        look="edged"
        claim={claim}
        place={place}
        leaving={leaving}
        onExited={onExited}
        onDismiss={() => close("outside")}
        onKey={onKey}
        onLayout={(event) => void placeMenu(event.nativeEvent.layout)}
        style={styles.panel}
      >
        <Level entries={items} depth={0} {...level} />
      </ListPanel>
      {Array.from({ length: nesting(items) }, (_, index) => {
        const depth = index + 1
        const opener = menuLevel(items, path, depth - 1)[path[depth - 1] ?? -1]
        return (
          <SubmenuSlot
            key={depth}
            entry={
              path.length > depth && opener?.kind === "submenu"
                ? opener
                : undefined
            }
            row={() =>
              rows.get(`${depth - 1}:${path[depth - 1] ?? -1}`) ?? null
            }
            area={area}
            depth={depth}
            closing={leaving}
            {...level}
          />
        )
      })}
    </View>
  )
}

/** How long the pointer rests on a row before its submenu opens, and on another before an open one goes. */
const HOVER_MS = {
  opening: recipe.openDelay * 1000,
  leaving: recipe.leaveDelay * 1000,
} as const

type LevelProps = {
  path: MenuPath
  rows: Map<string, View>
  onPoint: (depth: number, index: number) => void
  onAway: (depth: number, index: number) => void
  onPress: (depth: number, index: number) => void
}
type SubmenuProps = LevelProps & {
  row: () => View | null
  area: RefObject<View | null>
  depth: number
}

/** The submenu open at `depth`, kept through its exit once it closes. */
function SubmenuSlot({
  entry,
  closing,
  ...props
}: SubmenuProps & { entry: MenuSubmenuEntry | undefined; closing: boolean }) {
  const [shown, setShown] = useState(entry)
  if (entry !== undefined && entry !== shown) setShown(entry)
  const presence = usePresence(entry !== undefined)
  if (!presence.mounted || shown === undefined) return null
  return (
    <SubmenuPanel
      key={shown.key}
      entry={shown}
      leaving={presence.leaving || closing}
      onExited={presence.exited}
      {...props}
    />
  )
}

function SubmenuPanel({
  entry,
  row,
  area,
  depth,
  leaving,
  onExited,
  ...level
}: SubmenuProps & PopupExit & { entry: MenuSubmenuEntry }) {
  const { frame } = useControlsHost().useOverlay()
  const [place, setPlace] = useState<PopupPlace | null>(null)

  async function placeSubmenu(panel: Size) {
    const measured = await measureInLayer(
      row(),
      frame.current,
      area.current ?? frame.current
    )
    if (measured === null) return
    setPlace(
      placeBeside({
        ...measured,
        panel,
        gap: recipe.offset,
        offset: popup.borderWidth,
        margin: popup.margin,
      })
    )
  }

  return (
    <PopupPanel
      look="edged"
      place={place}
      leaving={leaving}
      onExited={onExited}
      onLayout={(event) => void placeSubmenu(event.nativeEvent.layout)}
      style={styles.panel}
    >
      <View testID={entry.panelTestId} collapsable={false}>
        <Level entries={entry.items} depth={depth} {...level} />
      </View>
    </PopupPanel>
  )
}

function Level({
  entries,
  depth,
  path,
  rows,
  onPoint,
  onAway,
  onPress,
}: LevelProps & { entries: readonly MenuEntry[]; depth: number }) {
  const glyphs = hasGlyphs(entries)
  return entries.map((entry, index): ReactNode => {
    if (entry.kind !== "item" && entry.kind !== "submenu")
      return <MenuStaticEntry key={entry.key} entry={entry} glyphs={glyphs} />
    const row = (onIntent?: () => void) => (
      <Pressable
        key={entry.key}
        ref={(node) => {
          if (node === null) return undefined
          rows.set(`${depth}:${index}`, node)
          return () => {
            rows.delete(`${depth}:${index}`)
          }
        }}
        collapsable={false}
        focusable={false}
        testID={entry.testId}
        disabled={entry.disabled}
        onHoverIn={() => {
          onPoint(depth, index)
          onIntent?.()
        }}
        onHoverOut={() => onAway(depth, index)}
        onPress={() => onPress(depth, index)}
        style={styles.row}
      >
        <MenuRowFace
          entry={entry}
          glyphs={glyphs}
          highlighted={path[depth] === index && entry.disabled !== true}
        />
      </Pressable>
    )
    return entry.kind === "item" && entry.href !== undefined ? (
      <WithIntent key={entry.key} href={entry.href}>
        {row}
      </WithIntent>
    ) : (
      row()
    )
  })
}

/** Readies the address a row opens as the pointer reaches it. */
function WithIntent({
  href,
  children,
}: {
  href: string
  children: (onIntent: () => void) => ReactNode
}) {
  const { onIntent } = useControlsHost().useLink(href)
  return children(onIntent)
}

const styles = StyleSheet.create({
  slot: { alignSelf: "flex-start" },
  panel: { minWidth: recipe.minWidth, maxWidth: recipe.maxWidth },
  row: { flexDirection: "row", alignItems: "stretch" },
})
