import type { ReactNode } from "react"

export const loadSheet = () => import("./sheet-body")

function warmSheet() {
  // A missed prefetch is harmless. Opening the sheet makes its own request.
  void loadSheet().catch(() => undefined)
}

/** Keep the control mounted and start fetching the drawer as the viewer reaches for it. */
export function SheetTrigger({ children }: { children: ReactNode }) {
  return (
    <span
      style={{ display: "contents" }}
      onPointerEnter={warmSheet}
      onTouchStart={warmSheet}
      onFocus={warmSheet}
    >
      {children}
    </span>
  )
}
