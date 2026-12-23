import type { ReactNode } from "react"

export type CrossLabelProps = Readonly<{
  /** Whether the item is selected: which of the two labels shows. */
  selected: boolean
  /** A filled icon paints over its outline. */
  keepBase?: boolean
  /** Whether it was selected on the page this one replaced: the label starts there and crosses over on mount. */
  was?: boolean
  /** The label in its selected or its resting colour. */
  render: (selected: boolean) => ReactNode
}>
