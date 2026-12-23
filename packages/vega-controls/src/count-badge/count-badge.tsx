import { css, html } from "react-strict-dom"

import { roles } from "../text"
import { colors, sizes } from "../values.css"

/** How many, on a round plate. The control it stands on names the count, so the badge itself is hidden. */
export function CountBadge({ children }: { children: string }) {
  return (
    <html.div aria-hidden data-testid="count-badge" style={styles.plate}>
      <html.span style={[roles.stamp, styles.count]}>{children}</html.span>
    </html.div>
  )
}

const styles = css.create({
  plate: {
    boxSizing: "border-box",
    display: "flex",
    alignItems: "center",
    alignSelf: "center",
    justifyContent: "center",
    flexShrink: 0,
    height: sizes.countBadgeHeight,
    minWidth: sizes.countBadgeHeight,
    paddingInlineStart: sizes.countBadgePaddingX,
    paddingInlineEnd: sizes.countBadgePaddingX,
    borderRadius: sizes.countBadgeHeight,
    backgroundColor: colors.primary,
    color: colors.primaryForeground,
  },
  count: { whiteSpace: "nowrap" },
})
