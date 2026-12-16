import type { ReactNode } from "react"

/**
 * The Item contract shared by every host: web (`apps/v4/registry/bases/ui-sdk/ui`) and React Native
 * (`packages/vega-native`). Hosts accept at least these props with these meanings and may add platform props
 * (`className` on web, `testID` or `style` on native), but never rename or reinterpret these. The
 * contract uses compound parts, as web does; native still takes data props until it migrates (see "Decisions from the
 * contract rollout" in `docs/vega-direction.md`).
 */
export type ItemVariant = "default" | "outline" | "muted"
export type ItemSize = "default" | "sm" | "xs"
export type ItemMediaVariant = "default" | "icon" | "image"

export type ItemProps = {
  variant?: ItemVariant
  size?: ItemSize
  children: ReactNode
}
export type ItemMediaProps = { variant?: ItemMediaVariant; children: ReactNode }
export type ItemContentProps = { children: ReactNode }
export type ItemTitleProps = { children: ReactNode }
export type ItemDescriptionProps = { children: ReactNode }
export type ItemActionsProps = { children: ReactNode }
