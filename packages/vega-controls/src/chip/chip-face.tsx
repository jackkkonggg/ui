import { css, html } from "react-strict-dom"

import { FocusRing } from "../focus-ring"
import { layers } from "../layers"
import { motion } from "../motion.css"
import { pressable } from "../pressable"
import { oneLine, roles } from "../text"
import { colors, media, sizes, text, tints } from "../values.css"
import { CrossLabel } from "./cross-label"

/** `md`: filters, categories and interests. `sm`: a tag in a line of facts. */
export type ChipSize = "md" | "sm"

/** The styles of a chip's own element, the link or button the app makes it. `ChipFace` goes inside. */
export function chipBox({
  size = "md",
  selected = false,
  hovered,
  touch = false,
  still = false,
}: {
  size?: ChipSize
  selected?: boolean
  hovered: boolean
  /** Fingers, where no media query says so. */
  touch?: boolean
  /** The set's own plate travels under it, so it keeps still. */
  still?: boolean
}) {
  return [
    styles.box,
    size === "md" ? styles.md : styles.sm,
    touch && (size === "md" ? styles.touch : styles.smallTouch),
    selected ? styles.onPlate : styles.onPage,
    pressable(hovered, still ? "still" : "control"),
  ]
}

/** A chip: a hairline box that fills and brightens under the pointer, and stands on a white plate while chosen. */
export function ChipFace({
  size = "md",
  selected = false,
  hovered,
  focused,
  ownPlate = true,
  wasSelected,
  children,
}: {
  size?: ChipSize
  selected?: boolean
  hovered: boolean
  /** Left out in a browser, which shows the ring itself. */
  focused?: boolean
  /** False leaves the plate to the set's travelling one (`ChipPlate`); the label still changes with it. */
  ownPlate?: boolean
  /** Chosen on the page this one replaced: its label starts there and crosses over. */
  wasSelected?: boolean
  children: string
}) {
  return (
    <>
      {selected ? (
        ownPlate && (
          <html.div style={[layers.fill, layers.inert, styles.plate]} />
        )
      ) : (
        <html.div
          style={[
            layers.fill,
            layers.inert,
            styles.overEdge,
            styles.fill,
            hovered && styles.filled,
          ]}
        />
      )}
      <html.div
        style={[
          layers.fill,
          layers.inert,
          styles.overEdge,
          styles.edge,
          selected ? styles.noEdge : hovered ? styles.edgeLit : styles.edgeRest,
        ]}
      />
      <CrossLabel
        selected={selected}
        was={wasSelected}
        render={(lit) => (
          <html.div
            style={[
              styles.label,
              !lit && !hovered && styles.soft,
              lit ? styles.onPlate : styles.onPage,
            ]}
          >
            <html.span
              style={[roles.label, size === "sm" && styles.small, oneLine]}
            >
              {children}
            </html.span>
          </html.div>
        )}
      />
      <FocusRing visible={focused} />
    </>
  )
}

/** The plate of a set whose plate travels: it fills the chosen chip inside its edge. */
export function ChipPlate() {
  return (
    <html.div
      style={[layers.fill, layers.inert, styles.plate, styles.withinEdge]}
    />
  )
}

const EDGE = sizes.chipBorderWidth
const styles = css.create({
  box: {
    position: "relative",
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    maxWidth: "100%",
    whiteSpace: "nowrap",
    backgroundColor: "transparent",
    borderWidth: EDGE,
    borderStyle: "solid",
    borderColor: "transparent",
    outlineStyle: "none",
    cursor: "pointer",
    textDecorationLine: "none",
  },
  md: {
    height: {
      default: sizes.chipHeight,
      [media.coarse]: sizes.chipTouchHeight,
    },
    paddingInlineStart: sizes.chipPaddingX,
    paddingInlineEnd: sizes.chipPaddingX,
  },
  sm: {
    paddingInlineStart: sizes.chipSmallPaddingX,
    paddingInlineEnd: sizes.chipSmallPaddingX,
    paddingTop: sizes.chipSmallPaddingY,
    paddingBottom: sizes.chipSmallPaddingY,
  },
  touch: { height: sizes.chipTouchHeight },
  smallTouch: {
    minHeight: sizes.chipTouchHeight,
    minWidth: sizes.chipTouchHeight,
  },
  onPage: { color: colors.foreground },
  onPlate: { color: colors.primaryForeground },
  /** The layers cover the edge too, so a fill has no gap inside its hairline. */
  overEdge: {
    top: `-${EDGE}`,
    right: `-${EDGE}`,
    bottom: `-${EDGE}`,
    left: `-${EDGE}`,
  },
  withinEdge: { top: EDGE, right: EDGE, bottom: EDGE, left: EDGE },
  plate: { backgroundColor: colors.primary },
  fill: {
    backgroundColor: colors.white,
    opacity: 0,
    transitionProperty: "opacity",
    transitionDuration: motion.snapDuration,
    transitionTimingFunction: motion.easeOut,
  },
  filled: { opacity: sizes.chipHoverFillOpacity },
  edge: {
    borderWidth: EDGE,
    borderStyle: "solid",
    transitionProperty: "border-color",
    transitionDuration: motion.snapDuration,
    transitionTimingFunction: motion.easeOut,
  },
  noEdge: { borderColor: "transparent" },
  edgeRest: { borderColor: colors.border },
  edgeLit: { borderColor: tints.chipHoverBorder },
  label: {
    position: "relative",
    display: "flex",
    minWidth: 0,
    flexShrink: 1,
    transitionProperty: "opacity",
    transitionDuration: motion.snapDuration,
    transitionTimingFunction: motion.easeOut,
  },
  soft: { opacity: sizes.chipSoftOpacity },
  small: { fontSize: text.captionSize, lineHeight: text.captionLineHeight },
})
