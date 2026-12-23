import { css, html } from "react-strict-dom"

import { roles } from "../text"
import { media, sizes, tints } from "../values.css"
import { tilesGrid } from "./choice-tiles-grid"
import type { ChoiceTilesProps } from "./choice-tiles.types"

/** Web: the tiles' boxes while their code is on its way, each as wide as its tile will be. */
export function ChoiceTilesSkeleton({
  columns,
  options,
}: Pick<ChoiceTilesProps, "columns" | "options">) {
  return (
    <html.div
      aria-hidden
      data-reveal-pane="fallback"
      style={tilesGrid(columns)}
    >
      {options.map((option) => (
        <html.div key={option.id} data-slot="skeleton" style={styles.bone}>
          {columns === "fit" && (
            <html.span style={[roles.label, styles.words]}>
              {option.startIcon}
              {option.text}
            </html.span>
          )}
        </html.div>
      ))}
    </html.div>
  )
}

const styles = css.create({
  bone: {
    minHeight: {
      default: sizes.tilesHeight,
      [media.coarse]: sizes.tilesTouchHeight,
    },
    backgroundColor: tints.skeleton,
  },
  words: {
    display: "inline-flex",
    alignItems: "center",
    gap: sizes.tilesIconGap,
    paddingInlineStart: sizes.tilesFitPaddingX,
    paddingInlineEnd: sizes.tilesFitPaddingX,
    fontSize: sizes.tilesFontSize,
    lineHeight: sizes.tilesLineHeight,
    visibility: "hidden",
  },
})
