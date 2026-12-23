import type { ComponentProps } from "react"
import { css } from "react-strict-dom"

import { tints } from "./values.css"
import { resolveStyles } from "./web-classes"

/** Web: `Skeleton` as a `div` a page places and sizes with classes. What it holds is unseen and gives it its size. */
export function SkeletonElement({
  className = "",
  ...props
}: ComponentProps<"div">) {
  const tone = resolveStyles([styles.bone]).className ?? ""
  return (
    <div
      aria-hidden
      data-slot="skeleton"
      className={`${tone} ${className}`}
      {...props}
    />
  )
}

const styles = css.create({ bone: { backgroundColor: tints.skeleton } })
