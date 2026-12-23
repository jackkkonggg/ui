import { css, html } from "react-strict-dom"

import { frosted } from "../frosted"
import { oneLine, roles, tightTag } from "../text"
import { colors, sizes, tints } from "../values.css"

/**
 * - `outline`: in a line of text, beside what it says something about ("Pack", "Host").
 * - `solid`: over artwork, the one thing to see first ("Live", "New season").
 * - `plate`: over artwork, frosted and quiet: a place in a list.
 */
export type TagLook = "outline" | "solid" | "plate"

/** A word or a number in mono capitals. The app places it; nothing presses it. */
export function Tag({
  look = "outline",
  tone = "normal",
  testId,
  children,
}: {
  look?: TagLook
  /** An `outline` tag in the amber of a warning. */
  tone?: "normal" | "warning"
  testId?: string
  children: string
}) {
  return (
    <html.div
      data-testid={testId}
      style={[
        styles.tag,
        looks[look],
        look === "outline" ? styles.inline : styles.art,
        look === "plate" && frosted,
        tone === "warning" && styles.warning,
      ]}
    >
      <html.span style={[roles.stamp, look === "outline" ? oneLine : tightTag]}>
        {children}
      </html.span>
    </html.div>
  )
}

const styles = css.create({
  tag: {
    boxSizing: "border-box",
    display: "flex",
    alignSelf: "flex-start",
    minWidth: 0,
    maxWidth: "100%",
  },
  inline: {
    // Its line is centred on the text beside it, whatever that line's own alignment.
    alignSelf: "center",
    flexShrink: 0,
    paddingInline: sizes.tagPaddingX,
    paddingBlock: sizes.tagPaddingY,
  },
  art: {
    paddingInline: sizes.tagArtPaddingX,
    paddingBlock: sizes.tagArtPaddingY,
  },
  warning: {
    borderColor: colors.signalDegraded,
    color: colors.signalDegraded,
  },
})

const looks = css.create({
  outline: {
    borderWidth: sizes.tagBorderWidth,
    borderStyle: "solid",
    borderColor: colors.border,
    color: colors.foreground,
  },
  solid: {
    backgroundColor: colors.foreground,
    color: colors.background,
    // An edge and two soft layers, so it stands off a white frame.
    boxShadow: `0 0 0 1px ${tints.tagShadowEdge}, 0 1px 3px ${tints.tagShadow}, 0 2px 10px ${tints.tagSoftShadow}`,
  },
  plate: {
    borderWidth: sizes.tagBorderWidth,
    borderStyle: "solid",
    borderColor: tints.tagPlateEdge,
    backgroundColor: tints.tagPlate,
    color: colors.foreground,
  },
})
