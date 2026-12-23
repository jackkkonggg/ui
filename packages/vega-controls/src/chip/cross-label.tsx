import type { CrossLabelProps } from "./cross-label.types"

/** Web: one label; its colour runs on the selection's own timing in CSS (`selectionTransition`). */
export function CrossLabel({ selected, render }: CrossLabelProps) {
  return render(selected)
}
