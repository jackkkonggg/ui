import type { ReactNode } from "react"
import { css, html } from "react-strict-dom"

import { breaks, roles } from "../text"
import { colors, sizes, tints } from "../values.css"

export type DataTableColumn = Readonly<{
  key: string
  label: string
  /** Stands beside the label: what removes the column. */
  action?: ReactNode
  /** Measurements, codes and dates, which are set in the mono face. */
  reading?: boolean
  /**
   * The column keeps this width. Columns without one share what is left; where all have one, they share it too. A table
   * wider than its place scrolls.
   */
  width?: number
  /** Each cell is itself a control. */
  control?: boolean
}>

export type DataTableRow = Readonly<{
  key: string
  /** One for each column, in order. The first names the row. */
  cells: readonly ReactNode[]
}>

/** A small table of readings on a plate, or `plain` in a page's small print, in the colour of the text around it. */
export function DataTable({
  label,
  columns,
  rows,
  plain = false,
}: Readonly<{
  label: string
  columns: readonly DataTableColumn[]
  rows: readonly DataTableRow[]
  plain?: boolean
}>) {
  const width = columns.reduce((sum, column) => sum + (column.width ?? 0), 0)
  const allKept = columns.every((column) => column.width !== undefined)
  const held = ({ width: kept }: DataTableColumn) =>
    kept === undefined ? styles.shares : styles.keeps(kept, allKept ? 1 : 0)
  const pad = plain ? styles.plainCell : styles.cell
  return (
    <html.div style={[styles.frame, width > 0 && styles.scroller]}>
      <html.div
        role="table"
        aria-label={label}
        style={[
          styles.table,
          !plain && styles.plate,
          width > 0 && styles.atLeast(width),
        ]}
      >
        <html.div role="row" style={styles.row}>
          {columns.map((column) => (
            <html.div
              key={column.key}
              role="columnheader"
              style={[styles.column, pad, held(column), styles.head]}
            >
              <html.span
                style={[
                  plain ? roles.caption : roles.eyebrowSm,
                  !plain && styles.muted,
                  breaks.wholeWords,
                ]}
              >
                {column.label}
              </html.span>
              {column.action}
            </html.div>
          ))}
        </html.div>
        {rows.map((row) => (
          <html.div
            key={row.key}
            role="row"
            style={[styles.row, !plain && styles.ruled]}
          >
            {columns.map((column, index) => (
              <html.div
                key={column.key}
                role={index === 0 ? "rowheader" : "cell"}
                style={[
                  styles.column,
                  pad,
                  held(column),
                  column.control && styles.control,
                ]}
              >
                <Cell column={column} names={index === 0} plain={plain}>
                  {row.cells[index]}
                </Cell>
              </html.div>
            ))}
          </html.div>
        ))}
      </html.div>
    </html.div>
  )
}

function Cell({
  column,
  names,
  plain,
  children,
}: {
  column: DataTableColumn
  names: boolean
  plain: boolean
  children: ReactNode
}) {
  if (typeof children !== "string") return children
  const role =
    column.reading && !plain
      ? roles.metadata
      : names && !plain
        ? roles.labelStrong
        : roles.caption
  return <html.span style={[role, breaks.wholeWords]}>{children}</html.span>
}

const styles = css.create({
  frame: { width: "100%", minWidth: 0 },
  scroller: { overflowX: "auto" },
  table: { display: "flex", flexDirection: "column", width: "100%" },
  atLeast: (width: number) => ({ minWidth: width }),
  plate: { backgroundColor: tints.dataTablePlate, color: colors.foreground },
  row: { display: "flex", flexDirection: "row", width: "100%" },
  ruled: {
    borderTopWidth: sizes.dataTableRuleWidth,
    borderTopStyle: "solid",
    borderTopColor: tints.dataTableRule,
  },
  column: {
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    minWidth: 0,
  },
  shares: { flexGrow: 1, flexShrink: 1, flexBasis: 0 },
  keeps: (width: number, grow: number) => ({
    width,
    flexGrow: grow,
    flexShrink: 0,
  }),
  cell: {
    paddingInlineStart: sizes.dataTablePaddingX,
    paddingInlineEnd: sizes.dataTablePaddingX,
    paddingTop: sizes.dataTablePaddingY,
    paddingBottom: sizes.dataTablePaddingY,
  },
  plainCell: {
    paddingTop: sizes.dataTablePlainPaddingY,
    paddingBottom: sizes.dataTablePlainPaddingY,
  },
  control: {
    justifyContent: "flex-start",
    paddingInlineStart: sizes.dataTableControlPadding,
    paddingInlineEnd: sizes.dataTableControlPadding,
    paddingTop: sizes.dataTableControlPadding,
    paddingBottom: sizes.dataTableControlPadding,
  },
  head: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  muted: { color: colors.mutedForeground },
})
