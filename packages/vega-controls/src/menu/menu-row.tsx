import type { ReactNode } from "react"
import { css, html } from "react-strict-dom"

import { Button } from "../button/button"
import { useControlsHost } from "../host"
import { IconContext } from "../icon-context"
import { layers } from "../layers"
import { menu as recipe } from "../recipes"
import { breaks, roles } from "../text"
import { colors, sizes, tints } from "../values.css"
import type {
  MenuEntry,
  MenuItemEntry,
  MenuStepperEntry,
  MenuSubmenuEntry,
  MenuTone,
} from "./menu.types"

/**
 * A row as it looks: its glyph centred on the label's first line, its label with an optional description under it, and
 * its detail and caret at the end. The host around it owns the press, the keyboard and `highlighted`.
 */
export function MenuRowFace({
  entry,
  highlighted = false,
  glyphs,
  labelId,
  descriptionId,
}: {
  entry: MenuItemEntry | MenuSubmenuEntry
  /** Under the pointer, the keyboard's row, or the row whose submenu is open. */
  highlighted?: boolean
  /** Whether a row of this menu has a glyph (`hasGlyphs`): the others then keep its place, so every label lines up. */
  glyphs: boolean
  /** Ids for the label and description, for a host that names the row by them. */
  labelId?: string
  descriptionId?: string
}) {
  const { icons } = useControlsHost()
  const { label, detail, disabled, tone = "default" } = entry
  const item = entry.kind === "item" ? entry : undefined
  const submenu = entry.kind === "submenu"
  const icon =
    item?.checked === undefined
      ? entry.icon
      : item.checked
        ? icons.chosen
        : null
  return (
    <html.div
      data-slot="menu-row"
      style={[
        styles.row,
        highlighted && highlights[tone],
        disabled && styles.disabled,
      ]}
    >
      {glyphs && <Glyph tone={tone}>{icon}</Glyph>}
      <html.div style={[layers.column, styles.text]}>
        <html.span
          id={labelId}
          style={[roles.label, breaks.pretty, tones[tone]]}
        >
          {label}
        </html.span>
        {Boolean(item?.description) && (
          <html.span id={descriptionId} style={[roles.caption, styles.muted]}>
            {item?.description}
          </html.span>
        )}
      </html.div>
      {(Boolean(detail) || submenu) && (
        <html.div style={[roles.caption, styles.detail]}>
          {typeof detail === "string" ? (
            <html.span style={[roles.caption, styles.muted]}>
              {detail}
            </html.span>
          ) : (
            detail
          )}
          {submenu && (
            <IconContext
              value={{ size: recipe.caret, color: colors.mutedForeground }}
            >
              {icons.submenu}
            </IconContext>
          )}
        </html.div>
      )}
    </html.div>
  )
}

function Glyph({
  tone = "default",
  children,
}: {
  tone?: MenuTone
  children: ReactNode
}) {
  return (
    <html.div style={[styles.glyph, tones[tone]]}>
      <IconContext value={{ size: recipe.glyph, color: raw[tone] }}>
        {children}
      </IconContext>
    </html.div>
  )
}

/** Whether any row of a menu has a glyph or a tick. */
export function hasGlyphs(entries: readonly MenuEntry[]) {
  return entries.some(
    (entry) =>
      (entry.kind === "item" && entry.checked !== undefined) ||
      ("icon" in entry && Boolean(entry.icon))
  )
}

/** Every entry the keyboard passes over, which looks the same in a menu and in a sheet. */
export function MenuStaticEntry({
  entry,
  glyphs,
}: {
  glyphs: boolean
  entry: Exclude<MenuEntry, MenuItemEntry | MenuSubmenuEntry>
}) {
  switch (entry.kind) {
    case "separator":
      return <html.div role="separator" style={styles.rule} />
    case "heading":
      return (
        <html.div style={styles.heading}>
          {glyphs && <html.div style={styles.gutter} />}
          <html.span style={[roles.bodySm, breaks.pretty, styles.muted]}>
            {entry.label}
          </html.span>
        </html.div>
      )
    case "usage":
      return (
        <html.div style={styles.usage} data-testid={entry.testId}>
          {/* The space keeps the line one sentence when read as text. */}
          <html.span style={[roles.caption, styles.muted]}>
            {`${entry.label} `}
          </html.span>
          <html.span style={[roles.metadata, styles.muted]}>
            {entry.value}
          </html.span>
        </html.div>
      )
    case "stepper":
      return <Stepper entry={entry} />
    case "content":
      return entry.content
  }
}

function Stepper({ entry }: { entry: MenuStepperEntry }) {
  const { icons } = useControlsHost()
  const step = (
    { label, onPress }: MenuStepperEntry["more"],
    icon: ReactNode
  ) => (
    <Button
      variant="secondary"
      size="sm"
      icon
      label={label}
      disabled={!onPress}
      onPress={onPress}
    >
      {icon}
    </Button>
  )
  return (
    <html.div style={styles.stepper} data-testid={entry.testId}>
      <IconContext value={{ size: recipe.glyph, color: colors.foreground }}>
        {entry.icon}
      </IconContext>
      <html.div style={styles.stepperLabel}>
        <html.span style={[roles.label, breaks.pretty]}>
          {entry.label}
        </html.span>
      </html.div>
      {step(entry.fewer, icons.fewer)}
      <html.div style={styles.count} data-testid={entry.countTestId}>
        <html.span style={roles.label}>{String(entry.count)}</html.span>
      </html.div>
      {step(entry.more, icons.more)}
    </html.div>
  )
}

/** The label colours again, as the plain values an icon's drawing takes. */
const raw = {
  default: colors.foreground,
  danger: colors.destructive,
} as const satisfies Record<MenuTone, string>

const tones = css.create({
  default: { color: colors.foreground },
  danger: { color: colors.destructive },
})

/** A row's highlight, which a sheet's row takes while it is pressed or has the keyboard. */
export const highlights = css.create({
  default: { backgroundColor: tints.menuHighlight },
  danger: { backgroundColor: tints.menuDangerHighlight },
})

const styles = css.create({
  row: {
    display: "flex",
    flexDirection: "row",
    flexGrow: 1,
    alignItems: "flex-start",
    gap: sizes.menuGap,
    paddingInline: sizes.menuPaddingX,
    paddingBlock: sizes.menuPaddingY,
    textAlign: "start",
  },
  disabled: { opacity: sizes.menuDisabledOpacity },
  glyph: {
    display: "flex",
    width: sizes.menuGlyph,
    height: sizes.menuGlyph,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    marginTop: sizes.menuGlyphTop,
  },
  text: {
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 0,
    gap: sizes.menuTextGap,
  },
  muted: { color: colors.mutedForeground },
  detail: {
    display: "flex",
    flexDirection: "row",
    alignSelf: "center",
    alignItems: "center",
    gap: sizes.menuDetailGap,
    flexShrink: 0,
    paddingLeft: sizes.menuDetailPadding,
    color: colors.mutedForeground,
    fontVariant: "tabular-nums",
  },
  rule: {
    height: sizes.menuRuleWidth,
    flexShrink: 0,
    backgroundColor: colors.border,
  },
  heading: {
    display: "flex",
    flexDirection: "row",
    gap: sizes.menuGap,
    paddingInline: sizes.menuPaddingX,
    paddingTop: sizes.menuPaddingY,
  },
  gutter: { width: sizes.menuGlyph, flexShrink: 0 },
  usage: {
    display: "flex",
    flexDirection: "row",
    alignItems: "baseline",
    gap: sizes.menuDetailGap,
    paddingInline: sizes.menuPaddingX,
    paddingBlock: sizes.menuContentPaddingY,
  },
  stepper: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: sizes.menuGap,
    paddingInline: sizes.menuPaddingX,
    paddingBlock: sizes.menuContentPaddingY,
    color: colors.foreground,
  },
  stepperLabel: { flexGrow: 1, flexShrink: 1, minWidth: 0 },
  count: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: sizes.menuCountWidth,
  },
})
