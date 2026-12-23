import type { ReactNode } from "react"
import { AnimatedContent } from "@jackkkonggg/vega-web/animated-size"
import { MorphIcon } from "@jackkkonggg/vega-web/morph-icon"

export { Facts } from "@jackkkonggg/vega-web/facts"

/** Content whose box follows its width as it changes, at the leading edge, up to `maxWidth`. */
export function Fitted({
  gap,
  maxWidth,
  children,
}: {
  gap: number
  maxWidth: number
  children: ReactNode
}) {
  return (
    <AnimatedContent
      className="justify-start"
      gap={gap}
      contentMaxWidth={maxWidth}
    >
      {children}
    </AnimatedContent>
  )
}

/** The caret that turns over as what it opens does. In a browser it takes the text's colour. */
export function Caret({ open, size }: { open: boolean; size: number }) {
  return <MorphIcon name="chevron" active={open} size={size} />
}
