"use client"

import type { ReactNode } from "react"
import { css, html } from "react-strict-dom"

import { FocusRing } from "../focus-ring"
import { useControlsHost } from "../host"
import { IconContext } from "../icon-context"
import { PressTarget } from "../press-target"
import type { PressTargetProps } from "../press-target.types"
import { listRow as recipe } from "../recipes"
import { Skeleton } from "../skeleton"
import { clamp, looseData, oneLine, roles } from "../text"
import { touchPress } from "../touch-press"
import { colors, sizes, text, tints } from "../values.css"

export type ListRowProps = Pick<
  PressTargetProps,
  "href" | "onPress" | "label" | "testId" | "disabled"
> & {
  title: string
  /** How many lines the title may take. */
  lines?: 1 | 2
  /** A second line: what the row leads to, or its state. Text, or text with a part in another face. */
  detail?: ReactNode
  /** `data` for a date, a code or a measurement. */
  detailRole?: "caption" | "data"
  /** A glyph, a logo or initials before the words. */
  start?: ReactNode
  /** A poster before the words, in its own box; the row is then as tall as it needs. */
  picture?: ReactNode
  /** Under the words, inside the row: how far something has come. */
  children?: ReactNode
  /** A count, a date or a small mark after the words. */
  end?: ReactNode
  /** False where a press does something here instead of opening a page. */
  caret?: boolean
  /** False for a row alone in a card, which has its own edge. */
  ruled?: boolean
}

/** One row of a list that opens something. Without an address or a press it only shows, for an app that presses it. */
export function ListRow({
  href,
  onPress,
  label,
  testId,
  disabled,
  caret = href !== undefined || onPress !== undefined,
  ruled = true,
  ...content
}: ListRowProps) {
  const style = [
    styles.row,
    content.picture !== undefined
      ? styles.pictured
      : content.detail !== undefined
        ? styles.detailed
        : styles.single,
    !ruled && styles.unruled,
  ]
  const inside = <Content {...content} caret={caret} />
  if (href === undefined && onPress === undefined)
    return (
      <html.div data-testid={testId} style={style}>
        {inside}
      </html.div>
    )
  return (
    <PressTarget
      {...{ href, onPress, label, testId, disabled }}
      style={[style, styles.pressed, disabled !== true && touchPress]}
    >
      {({ focused }) => (
        <>
          {inside}
          <FocusRing wide visible={focused} />
        </>
      )}
    </PressTarget>
  )
}

function Content({
  title,
  lines = 1,
  detail,
  detailRole = "caption",
  start,
  picture,
  children,
  end,
  caret,
}: Omit<ListRowProps, "href" | "onPress" | "label" | "testId" | "disabled">) {
  const { icons } = useControlsHost()
  return (
    <>
      {start !== undefined && (
        <IconContext value={{ size: recipe.glyph, color: colors.foreground }}>
          {start}
        </IconContext>
      )}
      {picture !== undefined && (
        <html.div style={styles.picture}>{picture}</html.div>
      )}
      <html.div style={styles.words}>
        <html.span
          style={[
            roles.itemTitle,
            styles.title,
            lines === 1 ? oneLine : clamp.two,
          ]}
        >
          {title}
        </html.span>
        {detail !== undefined && (
          <html.span
            style={[
              detailRole === "data" ? roles.data : roles.caption,
              detailRole === "data" && [styles.data, looseData],
              styles.quiet,
              oneLine,
            ]}
          >
            {detail}
          </html.span>
        )}
        {children}
      </html.div>
      {end !== undefined && (
        <html.div style={styles.end}>
          {typeof end === "string" ? (
            <html.span style={[roles.note, styles.quiet]}>{end}</html.span>
          ) : (
            end
          )}
        </html.div>
      )}
      {caret && (
        <IconContext value={{ size: recipe.caret, color: tints.listRowCaret }}>
          {icons.submenu}
        </IconContext>
      )}
    </>
  )
}

/** Rows on their way: the row's own boxes, with a bone where each thing will be. */
export function ListRowSkeleton({
  count,
  start,
}: {
  count: number
  /** The bone of what leads each row. Left out, it is a poster's. */
  start?: ReactNode
}) {
  return Array.from({ length: count }, (_, index) => (
    <html.div
      key={index}
      aria-hidden
      style={[
        styles.row,
        start === undefined ? styles.pictured : styles.detailed,
      ]}
    >
      {start ?? <Skeleton style={styles.picture} />}
      <html.div style={styles.words}>
        <html.div style={[styles.line, styles.titleLine]}>
          <Skeleton style={styles.titleBar} />
        </html.div>
        <html.div style={[styles.line, styles.detailLine]}>
          <Skeleton style={styles.detailBar} />
        </html.div>
      </html.div>
    </html.div>
  ))
}

const styles = css.create({
  line: { display: "flex", flexDirection: "column", justifyContent: "center" },
  titleLine: { height: sizes.listRowTitleLineHeight },
  titleBar: { height: sizes.listRowTitleSize, width: "70%" },
  detailLine: { height: text.captionLineHeight },
  detailBar: { height: text.captionSize, width: "45%" },
  row: {
    position: "relative",
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: sizes.listRowGap,
    width: "100%",
    minWidth: 0,
    margin: 0,
    padding: 0,
    borderWidth: 0,
    borderBottomWidth: sizes.listRowRuleWidth,
    borderStyle: "solid",
    borderColor: tints.listRowRule,
    backgroundColor: "transparent",
    color: colors.foreground,
    textAlign: "start",
  },
  pressed: { cursor: { default: "pointer", ":disabled": "default" } },
  unruled: { borderBottomWidth: 0 },
  single: { minHeight: sizes.listRowHeight },
  detailed: { minHeight: sizes.listRowDetailHeight },
  pictured: { minHeight: sizes.listRowPictureHeight },
  picture: {
    position: "relative",
    overflow: "hidden",
    flexShrink: 0,
    width: sizes.listRowPictureWidth,
    height: sizes.listRowPictureArtHeight,
  },
  words: {
    display: "flex",
    flexDirection: "column",
    gap: sizes.listRowTextGap,
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
  },
  title: {
    fontSize: sizes.listRowTitleSize,
    lineHeight: sizes.listRowTitleLineHeight,
  },
  data: { fontSize: text.captionSize },
  quiet: { color: colors.mutedForeground },
  end: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: sizes.listRowEndGap,
    flexShrink: 0,
  },
})
