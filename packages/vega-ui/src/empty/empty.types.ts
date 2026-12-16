import type { ReactNode } from "react"

/**
 * The Empty contract shared by every host: web (`apps/v4/registry/bases/ui-sdk/ui`) and React Native
 * (`packages/vega-native`). Hosts accept at least these props with these meanings and may add platform props
 * (`className` on web, `testID` or `style` on native), but never rename or reinterpret these. The
 * contract uses compound parts, as web does; native still takes data props until it migrates (see "Decisions from the
 * contract rollout" in `docs/vega-direction.md`).
 */
export type EmptyMediaVariant = "default" | "icon"

export type EmptyProps = { children: ReactNode }
export type EmptyHeaderProps = { children: ReactNode }
export type EmptyMediaProps = {
  variant?: EmptyMediaVariant
  children: ReactNode
}
export type EmptyTitleProps = { children: ReactNode }
export type EmptyDescriptionProps = { children: ReactNode }
/** Actions below the message, such as a button that creates the first item. */
export type EmptyContentProps = { children: ReactNode }
