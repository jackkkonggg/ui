import type { ReactNode } from "react"

/** Native sheets are in the app bundle, so their triggers need no warmup. */
export function SheetTrigger({ children }: { children: ReactNode }) {
  return children
}
