import type { ReactNode } from "react"
import { css, html } from "react-strict-dom"

import { roles } from "../text"
import { colors, sizes, tints } from "../values.css"

/** What is picked and what to do with it: how much, what changes the pick beside that, and the actions at the end. */
export function SelectionBar({
  label,
  count,
  picks,
  children,
  testId,
}: {
  /** Names the bar. */
  label: string
  /** "2 selected". */
  count: string
  /** Quiet buttons that change what is picked: Select all, Clear. */
  picks?: ReactNode
  children: ReactNode
  testId?: string
}) {
  return (
    <html.div
      role="toolbar"
      aria-label={label}
      data-testid={testId}
      style={styles.bar}
    >
      <html.span style={[roles.eyebrowSm, styles.count]}>{count}</html.span>
      {picks}
      <html.div style={styles.spacer} />
      {children}
    </html.div>
  )
}

const styles = css.create({
  bar: {
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    columnGap: sizes.selectionBarGapX,
    rowGap: sizes.selectionBarGapY,
    paddingBlock: sizes.selectionBarPaddingY,
    paddingInlineStart: sizes.selectionBarPaddingStart,
    paddingInlineEnd: sizes.selectionBarPaddingEnd,
    borderWidth: sizes.selectionBarBorderWidth,
    borderStyle: "solid",
    borderColor: tints.selectionBarEdge,
    backgroundColor: colors.popover,
  },
  count: { color: colors.mutedForeground },
  spacer: { flexGrow: 1 },
})
