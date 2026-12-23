"use client"

import { useState } from "react"
import { css, html } from "react-strict-dom"

import { useAfter } from "../framework/use-after"
import { useHydrated } from "../framework/use-hydrated"
import { motion } from "../motion.css"
import { expandableText as recipe } from "../recipes"
import { sizes } from "../values.css"
import { Paragraphs, TextFade, Toggle } from "./expandable-text-face"
import type { ExpandableTextProps } from "./expandable-text.types"

export { FollowsText, type ExpandableTextProps } from "./expandable-text.types"

/** Characters a line holds at the widest: text with more than the cut lines take surely runs past them. */
const LONGEST_LINE = 180

type Measured = { full: number; overflows: boolean }

/**
 * Text cut to a few lines, behind Read more and Read less. Web: it is measured as it attaches, before the browser
 * paints. The server cannot measure: it draws the button for surely long text, and keeps the button's room for the rest,
 * so nothing moves once it is measured. Nothing animates until the button is pressed.
 */
export function ExpandableText({
  size = "lg",
  paragraphs,
  testId,
}: ExpandableTextProps) {
  const { lineHeight, clampHeight } = recipe[size]
  const surelyLong =
    paragraphs.join("").length > (clampHeight / lineHeight) * LONGEST_LINE
  const [measured, setMeasured] = useState<Measured>()
  const [expanded, setExpanded] = useState(false)
  const [animating, setAnimating] = useState(false)
  const hydrated = useHydrated()
  const [serverRendered] = useState(!hydrated)
  useAfter(animating, recipe.openDuration * 1000, () => setAnimating(false))
  const overflows = measured?.overflows ?? surelyLong
  const reserved = !overflows && serverRendered && !surelyLong
  function measure(node: HTMLElement | null) {
    if (!node) return
    const read = () => {
      const full = node.scrollHeight
      const overflows = full > clampHeight + 1
      setMeasured((held) =>
        held?.full === full && held.overflows === overflows
          ? held
          : { full, overflows }
      )
    }
    read()
    const observer = new ResizeObserver(read)
    observer.observe(node)
    return () => observer.disconnect()
  }
  return (
    <html.div style={[styles.root, sized[size]]}>
      <html.div
        data-testid={testId}
        style={[
          styles.region,
          expanded
            ? styles.height(measured ? `${measured.full}px` : "auto")
            : clamped[size],
          animating && styles.opening,
        ]}
      >
        <html.div ref={measure} style={[styles.text, paragraphGap[size]]}>
          <Paragraphs size={size}>{paragraphs}</Paragraphs>
        </html.div>
        <html.div
          style={[
            styles.fade,
            styles.height(`${clampHeight * recipe.fadeFraction}px`),
            (expanded || !overflows) && styles.clear,
            animating && styles.clearing,
          ]}
        >
          <TextFade />
        </html.div>
      </html.div>
      {(overflows || reserved) && (
        <html.div
          aria-hidden={reserved || undefined}
          style={reserved && styles.reserved}
        >
          <Toggle
            expanded={expanded}
            testId={testId}
            onPress={() => {
              setAnimating(true)
              setExpanded(!expanded)
            }}
          />
        </html.div>
      )}
    </html.div>
  )
}

const styles = css.create({
  root: { display: "flex", flexDirection: "column", alignItems: "flex-start" },
  region: {
    position: "relative",
    width: "100%",
    maxHeight: "max-content",
    overflow: "hidden",
  },
  height: (height: string) => ({ height }),
  opening: {
    transitionProperty: "height",
    transitionDuration: sizes.expandableTextOpenDuration,
    transitionTimingFunction: motion.easeOut,
  },
  text: { display: "flex", flexDirection: "column" },
  fade: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: "none",
  },
  clear: { opacity: 0 },
  clearing: {
    transitionProperty: "opacity",
    transitionDuration: sizes.expandableTextFadeDuration,
    transitionTimingFunction: "linear",
  },
  reserved: { visibility: "hidden" },
})

const sized = css.create({
  lg: { gap: sizes.expandableTextLgGap },
  md: { gap: sizes.expandableTextMdGap },
})
const clamped = css.create({
  lg: { height: sizes.expandableTextLgClampHeight },
  md: { height: sizes.expandableTextMdClampHeight },
})
/** A line between paragraphs. */
const paragraphGap = css.create({
  lg: { gap: sizes.expandableTextLgLineHeight },
  md: { gap: sizes.expandableTextMdLineHeight },
})
