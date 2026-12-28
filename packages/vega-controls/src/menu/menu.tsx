"use client"

import {
  createContext,
  lazy,
  Suspense,
  use,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from "react"
import { Menu as BaseMenu } from "@base-ui/react/menu"
import { css } from "react-strict-dom"

import { followPlainClick } from "../follow-click"
import { useControlsHost } from "../host"
import { useOpenState } from "../open-state"
import { popupFace } from "../popup/popup-face"
import { popupMarks } from "../popup/popup-marks"
import { menu as recipe, popup } from "../recipes"
import { SheetTrigger } from "../sheet/sheet-trigger"
import { focusTarget, TriggerSlot } from "../trigger-slot"
import { sizes } from "../values.css"
import { classesOf, resolveStyles } from "../web-classes"
import { hasGlyphs, MenuRowFace, MenuStaticEntry } from "./menu-row"
import type {
  MenuEntry,
  MenuItemEntry,
  MenuProps,
  MenuSubmenuEntry,
} from "./menu.types"

export type * from "./menu.types"

/**
 * Web: Base UI owns focus, the highlight, type-ahead, submenus, dismissal and returning focus to the trigger; the panel
 * and its rows wear the shared face. The popup is drawn in the page's body, or in the trigger's nearest
 * `data-menu-layer` element when the page names one.
 */
export function Menu({
  label,
  trigger,
  items,
  side = "bottom",
  align = "start",
  ...openState
}: MenuProps) {
  const [open, setOpen] = useOpenState(openState)
  const compact = useControlsHost().useCompact()
  // Base UI types a trigger's ref as its default `<button>`; the slot it renders here is a `<div>`.
  const slot = useRef<HTMLButtonElement>(null)
  const [layer, setLayer] = useState<HTMLElement | null>(null)
  if (compact)
    return (
      <>
        {/* The focused trigger stays mounted as the sheet's code arrives. */}
        <SheetTrigger>
          {trigger({ open, onPress: () => setOpen(!open) })}
        </SheetTrigger>
        <Suspense fallback={null}>
          <MenuSheet
            label={label}
            items={items}
            open={open}
            onOpenChange={setOpen}
          />
        </Suspense>
      </>
    )
  return (
    <BaseMenu.Root
      open={open}
      onOpenChange={(next) => {
        if (next)
          setLayer(
            slot.current?.closest<HTMLElement>("[data-menu-layer]") ?? null
          )
        setOpen(next)
      }}
    >
      <BaseMenu.Trigger
        ref={slot}
        nativeButton={false}
        tabIndex={-1}
        render={triggerSlot}
      >
        {trigger({ open })}
      </BaseMenu.Trigger>
      <Layer value={layer}>
        <Panel
          label={label}
          side={side}
          align={align}
          alignOffset={0}
          finalFocus={() => focusTarget(slot.current) ?? true}
        >
          <Entries items={items} />
        </Panel>
      </Layer>
    </BaseMenu.Root>
  )
}

/** Fetched the first time a phone opens a page with a menu. */
const MenuSheet = lazy(() =>
  import("./menu-sheet").then(({ MenuSheet }) => ({ default: MenuSheet }))
)

/** The slot takes Base UI's handlers, but not its button role or state, which the control inside carries. */
function triggerSlot({
  role: _role,
  "aria-haspopup": _popup,
  "aria-expanded": _expanded,
  "aria-controls": _controls,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <TriggerSlot {...props} />
}

/** Where a menu's popups are drawn; none is the page's body. */
const Layer = createContext<HTMLElement | null>(null)

function Panel({
  label,
  side,
  align,
  alignOffset,
  testId,
  finalFocus,
  children,
}: {
  label: string
  side: "bottom" | "top" | "inline-end"
  align: "start" | "center" | "end"
  alignOffset: number
  testId?: string
  finalFocus?: () => HTMLElement | true
  children: ReactNode
}) {
  return (
    <BaseMenu.Portal container={use(Layer) ?? undefined}>
      <BaseMenu.Positioner
        side={side}
        align={align}
        sideOffset={recipe.offset}
        alignOffset={alignOffset}
        collisionPadding={popup.margin}
        {...resolveStyles([placement.layer])}
      >
        <BaseMenu.Popup
          data-slot="menu-content"
          // `motion.css` lets the pointer through a closing panel by this name.
          data-vega-motion="popup-face"
          aria-label={label}
          data-testid={testId}
          finalFocus={finalFocus}
          className={(state) =>
            classesOf([
              popupFace.surface,
              popupFace.edged,
              popupFace.motion,
              popupMarks.pose,
              placement.panel,
              state.instant !== undefined && popupFace.instant,
            ])
          }
        >
          {children}
        </BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  )
}

function Entries({ items }: { items: readonly MenuEntry[] }) {
  const glyphs = hasGlyphs(items)
  return items.map((entry) => {
    if (entry.kind === "submenu")
      return <Submenu key={entry.key} entry={entry} glyphs={glyphs} />
    if (entry.kind !== "item")
      return <MenuStaticEntry key={entry.key} entry={entry} glyphs={glyphs} />
    return entry.href === undefined ? (
      <ActionItem key={entry.key} entry={entry} glyphs={glyphs} />
    ) : (
      <LinkItem key={entry.key} entry={entry} glyphs={glyphs} />
    )
  })
}

/** A row's props for its Base UI host: its label for type-ahead, its name and description, its look. */
function useRow(entry: MenuItemEntry | MenuSubmenuEntry, glyphs: boolean) {
  const id = useId()
  const [labelId, descriptionId] = [`${id}-label`, `${id}-description`]
  return {
    host: {
      label: entry.label,
      disabled: entry.disabled,
      "aria-labelledby": labelId,
      "aria-describedby":
        entry.kind === "item" && entry.description ? descriptionId : undefined,
      "data-testid": entry.testId,
      ...resolveStyles([
        placement.row,
        entry.disabled === true && placement.disabled,
      ]),
    },
    face: (highlighted: boolean) => (
      <MenuRowFace
        {...{ entry, glyphs, highlighted, labelId, descriptionId }}
      />
    ),
  }
}

function ActionItem({
  entry,
  glyphs,
}: {
  glyphs: boolean
  entry: MenuItemEntry & { onSelect: () => void }
}) {
  const { host, face } = useRow(entry, glyphs)
  return (
    <BaseMenu.Item
      {...host}
      {...(entry.checked !== undefined && {
        role: "menuitemradio",
        "aria-checked": entry.checked,
      })}
      onClick={entry.onSelect}
      render={(props, state) => <div {...props}>{face(state.highlighted)}</div>}
    />
  )
}

/** A row that opens an address is a real anchor; a plain click goes through the app's router after `beforeNavigate`. */
function LinkItem({
  entry,
  glyphs,
}: {
  glyphs: boolean
  entry: Extract<MenuItemEntry, { href: string }>
}) {
  const { host, face } = useRow(entry, glyphs)
  const navigate = useControlsHost().useNavigate()
  return (
    <BaseMenu.LinkItem
      {...host}
      href={entry.href}
      closeOnClick
      onClick={(event) =>
        followPlainClick(event, navigate, entry.beforeNavigate, (go) =>
          go(entry.href)
        )
      }
      render={(props, state) => <a {...props}>{face(state.highlighted)}</a>}
    />
  )
}

/** A submenu's row, lit while its submenu is open, and its popup beside it with its first row level with the row. */
function Submenu({
  entry,
  glyphs,
}: {
  entry: MenuSubmenuEntry
  glyphs: boolean
}) {
  const { host, face } = useRow(entry, glyphs)
  return (
    <BaseMenu.SubmenuRoot>
      <BaseMenu.SubmenuTrigger
        {...host}
        render={(props, state) => (
          <div {...props}>{face(state.highlighted || state.open)}</div>
        )}
      />
      <Panel
        label={entry.label}
        side="inline-end"
        align="start"
        alignOffset={-popup.borderWidth}
        testId={entry.panelTestId}
      >
        <Entries items={entry.items} />
      </Panel>
    </BaseMenu.SubmenuRoot>
  )
}

const placement = css.create({
  layer: {
    zIndex: 50,
    isolation: "isolate",
    maxWidth: `calc(100vw - 2 * ${sizes.popupMargin})`,
  },
  panel: {
    width: "max-content",
    minWidth: sizes.menuMinWidth,
    maxWidth: `min(${sizes.menuMaxWidth}, var(--available-width))`,
    outline: "none",
  },
  row: {
    display: "flex",
    flexDirection: "column",
    color: "inherit",
    textDecoration: "none",
    cursor: "pointer",
    outline: "none",
    userSelect: "none",
  },
  disabled: { pointerEvents: "none" },
})
