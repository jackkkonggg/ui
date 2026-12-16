import type { ReactNode } from "react"

/**
 * The Breadcrumb contract shared by every host: web (`apps/v4/registry/bases/ui-sdk/ui`) and React Native
 * (`packages/vega-native`). Hosts accept at least these props with these meanings and may add platform props
 * (`className` on web, `testID` or `style` on native), but never rename or reinterpret these. The
 * contract uses compound parts, as web does; native still takes data props until it migrates (see "Decisions from the
 * contract rollout" in `docs/vega-direction.md`).
 */
export type BreadcrumbProps = { children: ReactNode }
export type BreadcrumbListProps = { children: ReactNode }
export type BreadcrumbItemProps = { children: ReactNode }
export type BreadcrumbLinkProps = {
  /** Where the link goes on web. Native has no URLs yet and relies on `onClick`. */
  href?: string
  onClick?: () => void
  children: ReactNode
}
/** The current page: shown, not linked. */
export type BreadcrumbPageProps = { children: ReactNode }
export type BreadcrumbSeparatorProps = { children?: ReactNode }
export type BreadcrumbEllipsisProps = Record<never, never>
