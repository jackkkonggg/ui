import type { ReactNode } from "react"

/**
 * The Avatar contract shared by every host: web (`apps/v4/registry/bases/ui-sdk/ui`) and React Native
 * (`packages/vega-native`). Hosts accept at least these props with these meanings and may add platform props
 * (`className` on web, `testID` or `style` on native), but never rename or reinterpret these. The
 * contract uses compound parts, as web does; native still takes data props until it migrates (see "Decisions from the
 * contract rollout" in `docs/vega-direction.md`).
 */
export type AvatarSize = "default" | "sm" | "lg"

export type AvatarProps = { size?: AvatarSize; children: ReactNode }
export type AvatarImageProps = { src: string; alt?: string }
/** Shown while the image loads or when it fails, usually initials. */
export type AvatarFallbackProps = { children: ReactNode }
