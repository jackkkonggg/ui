import type { ReactNode } from "react"

/**
 * The Pagination contract shared by every host: web (`apps/v4/registry/bases/ui-sdk/ui`) and React Native
 * (`packages/vega-native`). Hosts accept at least these props with these meanings and may add platform props
 * (`className` on web, `testID` or `style` on native), but never rename or reinterpret these. The
 * contract uses compound parts, as web does; native still takes data props until it migrates (see "Decisions from the
 * contract rollout" in `docs/vega-direction.md`).
 */
export type PaginationProps = { children: ReactNode }
export type PaginationContentProps = { children: ReactNode }
export type PaginationItemProps = { children: ReactNode }
export type PaginationLinkProps = {
  /** Marks the current page. */
  isActive?: boolean
  /** Where the link goes on web. Native has no URLs yet and relies on `onClick`. */
  href?: string
  onClick?: () => void
  children: ReactNode
}
export type PaginationPreviousProps = { href?: string; onClick?: () => void }
export type PaginationNextProps = { href?: string; onClick?: () => void }
export type PaginationEllipsisProps = Record<never, never>
