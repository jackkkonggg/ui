import { css, html } from "react-strict-dom"

import { Button } from "../button/button"
import { breaks, roles } from "../text"
import { colors, sizes } from "../values.css"
import { FADE_IMAGE } from "./expandable-text.types"

export function Paragraphs({
  size,
  children,
}: {
  size: "lg" | "md"
  children: readonly string[]
}) {
  return children.map((paragraph) => (
    <html.p
      key={paragraph}
      style={[
        roles.body,
        breaks.pretty,
        breaks.ownLines,
        styles.paragraph,
        size === "lg" ? styles.lg : styles.md,
      ]}
    >
      {paragraph}
    </html.p>
  ))
}

export function TextFade() {
  return (
    <html.div aria-hidden style={[styles.fade, styles.image(FADE_IMAGE)]} />
  )
}

export function Toggle({
  expanded,
  testId,
  onPress,
}: {
  expanded: boolean
  /** The text's own; the button's follows from it. */
  testId?: string
  onPress: () => void
}) {
  return (
    <Button
      size="sm"
      variant="quiet"
      expanded={expanded}
      testId={testId && `${testId}-toggle`}
      onPress={onPress}
    >
      {expanded ? "Read less" : "Read more"}
    </Button>
  )
}

const styles = css.create({
  paragraph: {
    margin: 0,
    color: colors.mutedForeground,
    userSelect: "text",
  },
  lg: { lineHeight: sizes.expandableTextLgLineHeight },
  md: { lineHeight: sizes.expandableTextMdLineHeight },
  fade: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: "none",
  },
  image: (image: string) => ({ backgroundImage: image }),
})
