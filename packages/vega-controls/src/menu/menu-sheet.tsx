"use client"

import { useState, type ReactNode } from "react"
import { css, html } from "react-strict-dom"

import { followPlainClick } from "../follow-click"
import { useControlsHost } from "../host"
import { IconContext } from "../icon-context"
import { menu as recipe } from "../recipes"
import { Sheet } from "../sheet/sheet"
import { colors, sizes, tints } from "../values.css"
import { hasGlyphs, MenuRowFace, MenuStaticEntry } from "./menu-row"
import type {
  MenuItemEntry,
  MenuSheetProps,
  MenuSubmenuEntry,
} from "./menu.types"

/**
 * A menu's entries in a sheet at its content's height, with rows at a touch height. A submenu shows its entries under a
 * Back row. The sheet closes before a row acts.
 */
export function MenuSheet({
  label,
  items,
  open,
  headed = false,
  onOpenChange,
}: MenuSheetProps) {
  const { icons } = useControlsHost()
  const [path, setPath] = useState<readonly MenuSubmenuEntry[]>([])
  const submenu = path.at(-1)
  const heading = headed && items[0]?.kind === "heading" ? items[0] : undefined
  const entries = submenu?.items ?? (heading ? items.slice(1) : items)
  const glyphs = hasGlyphs(entries)
  const setOpen = (next: boolean) => {
    if (!next) setPath([])
    onOpenChange(next)
  }
  const choose = (act: () => void) => {
    setOpen(false)
    act()
  }
  return (
    <Sheet
      open={open}
      onOpenChange={setOpen}
      title={submenu?.label ?? heading?.label ?? label}
      hideHeading={!headed}
    >
      <html.div
        role="menu"
        aria-label={submenu?.label ?? label}
        data-testid={submenu?.panelTestId}
        style={[styles.list, headed && styles.headedList]}
      >
        {submenu && (
          <>
            <html.button
              type="button"
              aria-label="Back"
              style={styles.row}
              onClick={() => setPath(path.slice(0, -1))}
            >
              <html.div style={styles.back}>
                <IconContext
                  value={{ size: recipe.glyph, color: colors.foreground }}
                >
                  {icons.back}
                </IconContext>
              </html.div>
            </html.button>
            <html.div style={styles.rule} />
          </>
        )}
        {entries.map((entry) =>
          entry.kind === "item" || entry.kind === "submenu" ? (
            <SheetRow
              key={entry.key}
              headed={headed}
              glyphs={glyphs}
              entry={entry}
              choose={choose}
              enter={(next) => setPath([...path, next])}
            />
          ) : entry.kind === "separator" ? (
            !headed && <html.div key={entry.key} style={styles.rule} />
          ) : (
            <html.div key={entry.key} style={styles.inset}>
              <MenuStaticEntry entry={entry} glyphs={glyphs} />
            </html.div>
          )
        )}
      </html.div>
    </Sheet>
  )
}

function SheetRow({
  headed,
  glyphs,
  entry,
  choose,
  enter,
}: {
  headed: boolean
  glyphs: boolean
  entry: MenuItemEntry | MenuSubmenuEntry
  choose: (act: () => void) => void
  enter: (submenu: MenuSubmenuEntry) => void
}) {
  const navigate = useControlsHost().useNavigate()
  const tone = entry.tone ?? "default"
  const style = [styles.row, answers[tone], headed && styles.headedRow]
  const face: ReactNode = <MenuRowFace entry={entry} glyphs={glyphs} />
  // A row that opens an address is a real anchor in a browser; a plain click goes through the router after closing.
  if (entry.kind === "item" && entry.href !== undefined && !headed) {
    const { href, beforeNavigate } = entry
    return (
      <html.a
        href={href}
        role="menuitem"
        data-testid={entry.testId}
        style={[style, styles.link]}
        onClick={(event) =>
          followPlainClick(event, navigate, beforeNavigate, (go) =>
            choose(() => go(href))
          )
        }
      >
        {face}
      </html.a>
    )
  }
  const act = () => {
    if (entry.kind === "submenu") return enter(entry)
    if (entry.href === undefined) return choose(entry.onSelect)
    const { href, beforeNavigate } = entry
    choose(() => {
      beforeNavigate?.()
      navigate?.(href)
    })
  }
  const checked = entry.kind === "item" ? entry.checked : undefined
  return (
    <html.button
      type="button"
      role={checked === undefined ? "menuitem" : "menuitemradio"}
      aria-checked={checked}
      aria-haspopup={entry.kind === "submenu" ? "menu" : undefined}
      disabled={entry.disabled}
      data-testid={entry.testId}
      style={style}
      onClick={act}
    >
      {face}
    </html.button>
  )
}

const answers = css.create({
  default: {
    backgroundColor: {
      default: "transparent",
      ":active": tints.menuHighlight,
      ":focus-visible": tints.menuHighlight,
    },
  },
  danger: {
    backgroundColor: {
      default: "transparent",
      ":active": tints.menuDangerHighlight,
      ":focus-visible": tints.menuDangerHighlight,
    },
  },
})

const styles = css.create({
  list: {
    display: "flex",
    flexDirection: "column",
    paddingBottom: sizes.menuSheetPaddingBottom,
  },
  headedList: { paddingBottom: 0, paddingInline: sizes.menuSheetRowPaddingX },
  row: {
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    minHeight: sizes.menuSheetRowHeight,
    width: "100%",
    paddingInline: sizes.menuSheetRowPaddingX,
    borderWidth: 0,
    backgroundColor: "transparent",
    color: colors.foreground,
    cursor: "pointer",
    textAlign: "start",
    outline: "none",
  },
  headedRow: {
    borderBottomWidth: sizes.menuRuleWidth,
    borderBottomColor: tints.menuSheetRule,
    borderBottomStyle: "solid",
  },
  /** On the rows' text edge, which this moves in. */
  inset: { paddingInline: sizes.menuSheetRowPaddingX },
  back: {
    display: "flex",
    paddingInline: sizes.menuPaddingX,
    paddingBlock: sizes.menuPaddingY,
  },
  link: { textDecoration: "none" },
  rule: {
    height: sizes.menuRuleWidth,
    flexShrink: 0,
    backgroundColor: tints.menuSheetRule,
  },
})
