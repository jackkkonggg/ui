import type { ReactNode } from "react"
import { css, html } from "react-strict-dom"

import { breaks, roles } from "../text"
import { colors, sizes } from "../values.css"

/** One setting: its name, what it does, and its control at the end. The app gives it a card or a rule. */
export function SettingRow({
  label,
  caption,
  testId,
  children,
}: {
  label: string
  caption?: string
  testId?: string
  /** A switch, a button or a select. */
  children: ReactNode
}) {
  return (
    <html.div data-testid={testId} style={styles.row}>
      <html.div style={styles.words}>
        <html.p style={[roles.bodySm, breaks.pretty, styles.label]}>
          {label}
        </html.p>
        {caption !== undefined && (
          <html.p style={[roles.caption, styles.caption]}>{caption}</html.p>
        )}
      </html.div>
      {children}
    </html.div>
  )
}

const styles = css.create({
  row: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: sizes.settingRowGap,
    minHeight: sizes.settingRowHeight,
  },
  words: {
    display: "flex",
    flexDirection: "column",
    gap: sizes.settingRowTextGap,
    flexShrink: 1,
    minWidth: 0,
  },
  label: { margin: 0, color: colors.foreground },
  caption: { margin: 0, color: colors.mutedForeground },
})
