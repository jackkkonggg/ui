import { css } from "react-strict-dom"

import { sizes } from "../values.css"
import type { ChoiceTilesProps } from "./choice-tiles.types"

/** Web: where the tiles stand. */
export function tilesGrid(columns: ChoiceTilesProps["columns"]) {
  return [
    styles.grid,
    columns === undefined
      ? styles.wraps
      : columns === "fit"
        ? styles.fits
        : styles.columns(`repeat(${columns}, minmax(0, 1fr))`),
  ]
}

const styles = css.create({
  grid: { display: "grid", gap: sizes.tilesGap },
  wraps: {
    gap: sizes.tilesWrapGap,
    gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${sizes.tilesMinWidth}), 1fr))`,
  },
  fits: { gridAutoFlow: "column", gridAutoColumns: "max-content" },
  columns: (gridTemplateColumns: string) => ({ gridTemplateColumns }),
})
