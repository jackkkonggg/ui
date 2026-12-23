import type { ReactNode } from "react"
import { css, html } from "react-strict-dom"

import { useCompactTouch } from "../compact-touch"
import { breaks, roles } from "../text"
import { colors, sizes, tints } from "../values.css"

/**
 * - `page`: in place of a page's or a section's content.
 * - `panel`: in a list or a panel that is itself small.
 * - `line`: one sentence in a section that has nothing.
 */
export type EmptyPanelSize = "page" | "panel" | "line"

/**
 * Nothing to show, or a read that failed: a hairline box with the brand's diamond, a heading, one quiet sentence and
 * any actions. Absence is stated once, never apologetic and never coloured. A phone's app draws it straight on the page.
 */
export function EmptyPanel({
  title,
  titleId,
  description,
  actions,
  footer,
  size = "page",
  underHeading = false,
  role,
  testId = "empty-panel",
}: {
  title?: string
  /** Lets the app move the keyboard to the heading once what stood here has gone. */
  titleId?: string
  description: string
  actions?: ReactNode
  /** Small print under the actions: an error's reference. */
  footer?: ReactNode
  size?: EmptyPanelSize
  /** It stands under a section's heading, so its own title is a size smaller. */
  underHeading?: boolean
  role?: "status" | "alert"
  testId?: string
}) {
  const phone = useCompactTouch()
  if (size === "line")
    return (
      <html.div
        role={role}
        data-testid={testId}
        style={[styles.box, styles.edge, styles.line]}
      >
        <Mark />
        <html.div style={styles.beside}>
          <html.p style={[roles.bodySm, breaks.pretty, styles.description]}>
            {description}
          </html.p>
        </html.div>
      </html.div>
    )
  return (
    <html.div
      role={role}
      data-testid={testId}
      style={[
        styles.box,
        styles.column,
        phone ? styles.phone : [styles.edge, styles[size]],
        underHeading && !phone && styles.close,
      ]}
    >
      {!phone && <Mark />}
      {Boolean(title) && (
        <html.h2
          id={titleId}
          tabIndex={titleId === undefined ? undefined : -1}
          style={[
            underHeading ? roles.bodyStrong : roles.heading,
            breaks.balance,
            styles.title,
          ]}
        >
          {title}
        </html.h2>
      )}
      <html.div style={styles.words}>
        <html.p
          style={[
            roles.bodySm,
            breaks.pretty,
            styles.description,
            styles.centred,
          ]}
        >
          {description}
        </html.p>
      </html.div>
      {actions !== undefined && (
        <html.div style={styles.actions}>{actions}</html.div>
      )}
      {footer}
    </html.div>
  )
}

function Mark() {
  return <html.div aria-hidden style={styles.mark} />
}

const styles = css.create({
  box: { display: "flex", alignItems: "center", color: colors.foreground },
  edge: {
    borderWidth: sizes.emptyPanelBorderWidth,
    borderStyle: "solid",
    borderColor: tints.emptyPanelEdge,
  },
  column: { flexDirection: "column" },
  page: {
    gap: sizes.emptyPanelPageGap,
    paddingInline: sizes.emptyPanelPagePaddingX,
    paddingBlock: sizes.emptyPanelPagePaddingY,
  },
  panel: {
    gap: sizes.emptyPanelPanelGap,
    paddingInline: sizes.emptyPanelPanelPaddingX,
    paddingBlock: sizes.emptyPanelPanelPaddingY,
  },
  /** Beside a smaller title the page's own gap looks loose. */
  close: { gap: sizes.emptyPanelPanelGap },
  phone: {
    gap: sizes.emptyPanelPhoneGap,
    paddingInline: sizes.emptyPanelPhonePaddingX,
    paddingBlock: sizes.emptyPanelPhonePaddingY,
  },
  line: {
    flexDirection: "row",
    gap: sizes.emptyPanelLineGap,
    padding: sizes.emptyPanelLinePadding,
  },
  mark: {
    boxSizing: "border-box",
    width: sizes.emptyPanelMark,
    height: sizes.emptyPanelMark,
    flexShrink: 0,
    borderWidth: sizes.emptyPanelBorderWidth,
    borderStyle: "solid",
    borderColor: colors.foreground,
    opacity: sizes.emptyPanelMarkOpacity,
    transform: "rotate(45deg)",
  },
  title: { margin: 0, textAlign: "center", outlineStyle: "none" },
  words: { maxWidth: sizes.emptyPanelDescriptionWidth },
  beside: { flexShrink: 1, minWidth: 0 },
  description: {
    margin: 0,
    color: colors.mutedForeground,
    userSelect: "text",
  },
  centred: { textAlign: "center" },
  actions: {
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    gap: sizes.emptyPanelActionsGap,
    marginTop: sizes.emptyPanelActionsTop,
  },
})
