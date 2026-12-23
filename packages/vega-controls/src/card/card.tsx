import type { ReactNode } from "react"
import { css, html } from "react-strict-dom"

import { layers } from "../layers"
import { colors, sizes } from "../values.css"

export type CardProps = Readonly<{
  children: ReactNode
  /** Content that runs to the edges: a list, a disclosure, or a layout with its own sides. */
  flush?: boolean
  as?: "div" | "section" | "article" | "li"
  role?: "status" | "row"
  label?: string
  labelledBy?: string
  testId?: string
}>

/** The plain surface a page puts things on: one fill, one hairline. */
export function Card({
  children,
  flush = false,
  as = "div",
  role,
  label,
  labelledBy,
  testId,
}: CardProps) {
  const props = {
    role,
    "aria-label": label,
    "aria-labelledby": labelledBy,
    "data-testid": testId,
  }
  const style = [styles.card, !flush && styles.padded]
  const content = (
    <>
      <html.div aria-hidden style={[layers.inert, styles.edge]} />
      {children}
    </>
  )
  // Written out, `style` too: a browser's build compiles only the elements and styles it finds by name.
  switch (as) {
    case "section":
      return (
        <html.section {...props} style={style}>
          {content}
        </html.section>
      )
    case "article":
      return (
        <html.article {...props} style={style}>
          {content}
        </html.article>
      )
    case "li":
      return (
        <html.li {...props} style={style}>
          {content}
        </html.li>
      )
    default:
      return (
        <html.div {...props} style={style}>
          {content}
        </html.div>
      )
  }
}

const OUTSIDE = `-${sizes.cardEdgeWidth}`
const styles = css.create({
  card: {
    position: "relative",
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    minWidth: 0,
    margin: 0,
    listStyleType: "none",
    backgroundColor: colors.card,
    color: colors.foreground,
  },
  padded: { padding: sizes.cardPadding, gap: sizes.cardGap },
  /** Outside the fill, so content that reaches the edge covers none of it. */
  edge: {
    position: "absolute",
    top: OUTSIDE,
    right: OUTSIDE,
    bottom: OUTSIDE,
    left: OUTSIDE,
    borderWidth: sizes.cardEdgeWidth,
    borderStyle: "solid",
    borderColor: colors.border,
  },
})
