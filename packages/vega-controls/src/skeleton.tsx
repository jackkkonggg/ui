import type { ComponentProps } from "react"
import { css, html } from "react-strict-dom"

import { colors, sizes } from "./values.css"

/**
 * A bone: the place of something still on its way, in the one tone they all share. A call site gives it a box and a
 * shape, never a colour. It is a leaf, so its opacity is its tone.
 */
export function Skeleton({
  style,
  artwork,
}: {
  style?: ComponentProps<typeof html.div>["style"]
  artwork?: boolean
}) {
  return (
    <html.div
      aria-hidden
      data-slot="skeleton"
      data-surface={artwork ? undefined : "detail"}
      data-skeleton-artwork={artwork ? "" : undefined}
      style={[styles.bone, style]}
    />
  )
}

const styles = css.create({
  bone: { backgroundColor: colors.foreground, opacity: sizes.skeletonOpacity },
})
