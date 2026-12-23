import { css, html } from "react-strict-dom"

import { roles } from "../text"
import { colors, sizes, tints } from "../values.css"

/** The name of a key, drawn as the key. */
export function Keycap({ children }: { children: string }) {
  return (
    <html.div style={styles.key}>
      <html.span style={[roles.label, styles.name]}>{children}</html.span>
    </html.div>
  )
}

const styles = css.create({
  key: {
    boxSizing: "border-box",
    display: "flex",
    alignItems: "center",
    alignSelf: "center",
    justifyContent: "center",
    flexShrink: 0,
    minWidth: sizes.keycapHeight,
    height: sizes.keycapHeight,
    paddingInlineStart: sizes.keycapPaddingX,
    paddingInlineEnd: sizes.keycapPaddingX,
    borderWidth: sizes.keycapBorderWidth,
    borderStyle: "solid",
    borderColor: colors.border,
    backgroundColor: tints.keycapFill,
    color: colors.foreground,
    pointerEvents: "none",
    userSelect: "none",
  },
  name: {
    fontSize: sizes.keycapFontSize,
    lineHeight: sizes.keycapLineHeight,
    whiteSpace: "nowrap",
  },
})
