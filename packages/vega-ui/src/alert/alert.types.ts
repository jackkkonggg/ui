import type { ReactNode } from "react"

/**
 * The Alert contract shared by every host: web (`apps/v4/registry/bases/ui-sdk/ui`) and React Native
 * (`packages/vega-native`). Hosts accept at least these props with these meanings and may add platform props
 * (`className` on web, `testID` or `style` on native), but never rename or reinterpret these. Both hosts compose
 * the same compound parts.
 */
export type AlertVariant = "default" | "destructive"

export type AlertProps = { variant?: AlertVariant; children: ReactNode }
export type AlertTitleProps = { children: ReactNode }
export type AlertDescriptionProps = { children: ReactNode }
/** Controls placed beside the message, such as a dismiss or undo button. */
export type AlertActionProps = { children: ReactNode }
