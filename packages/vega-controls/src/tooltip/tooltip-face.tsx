import type { ComponentProps, ReactNode } from "react"
import { css, html } from "react-strict-dom"

import { colors, sizes } from "../values.css"

type FaceStyle = ComponentProps<typeof html.div>["style"]

/**
 * The tooltip as it looks: a light label with an arrow, which fades in and leaves at once. A host puts it in place:
 * `style` and `arrowStyle` say where the tip and its arrow sit, and `host` carries what the host's own popup needs on
 * the element.
 */
export function TooltipFace({
  host,
  style,
  arrowStyle,
  instant = false,
  children,
}: {
  host?: object
  style?: FaceStyle
  arrowStyle: FaceStyle
  /** Shows with no fade: a tooltip swept to from another. */
  instant?: boolean
  children: ReactNode
}) {
  return (
    <html.div {...host} style={[styles.tip, instant && styles.instant, style]}>
      {children}
      <html.div aria-hidden style={[styles.arrow, arrowStyle]} />
    </html.div>
  )
}

const styles = css.create({
  tip: {
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: sizes.tooltipGap,
    paddingInline: sizes.tooltipPaddingX,
    paddingBlock: sizes.tooltipPaddingY,
    backgroundColor: colors.foreground,
    color: colors.background,
    fontSize: sizes.tooltipFontSize,
    lineHeight: sizes.tooltipLineHeight,
    opacity: { default: 1, "@starting-style": 0 },
    transitionProperty: "opacity",
    transitionDuration: sizes.tooltipFadeDuration,
    transitionTimingFunction: "linear",
  },
  instant: { transitionDuration: "0s" },
  arrow: {
    boxSizing: "border-box",
    position: "absolute",
    width: sizes.tooltipArrowSize,
    height: sizes.tooltipArrowSize,
    marginLeft: `-${sizes.tooltipArrowHalf}`,
    backgroundColor: colors.foreground,
    rotate: "45deg",
  },
})
