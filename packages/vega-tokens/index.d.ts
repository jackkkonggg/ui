export type ColorMode = "light" | "dark"
export type ColorRole = "background" | "foreground" | "card" | "card-foreground" | "popover" | "popover-foreground" | "primary" | "primary-foreground" | "secondary" | "secondary-foreground" | "muted" | "muted-foreground" | "accent" | "accent-foreground" | "destructive" | "destructive-foreground" | "border" | "input" | "ring" | "chart-1" | "chart-2" | "chart-3" | "chart-4" | "chart-5" | "sidebar" | "sidebar-foreground" | "sidebar-primary" | "sidebar-primary-foreground" | "sidebar-accent" | "sidebar-accent-foreground" | "sidebar-border" | "sidebar-ring"
export type TypeRole = "display" | "page-title" | "section-title" | "panel-title" | "heading" | "body-lg" | "body" | "body-strong" | "body-sm" | "label" | "label-strong" | "caption" | "card-title" | "card-meta" | "numeral" | "numeral-lg" | "eyebrow" | "eyebrow-sm" | "label-caps" | "tag" | "metadata" | "reading" | "stat"
export type FontWeight = 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900
export type TextTransform = "none" | "uppercase" | "lowercase" | "capitalize"
export interface TypeMetrics {
  readonly fontFamily: string
  readonly fontWeight: FontWeight
  readonly fontSize: number
  readonly fontSizeMedium: number | null
  readonly fontSizeLarge: number | null
  readonly lineHeightRatio: number
  readonly trackingEm: number
  readonly textTransform: TextTransform
  readonly figures: "tabular" | "proportional"
}
export interface TextStyle {
  fontFamily: string
  fontWeight: FontWeight
  fontSize: number
  lineHeight: number
  letterSpacing: number
  textTransform: TextTransform
  fontVariant: ("tabular-nums" | "proportional-nums")[]
}
export type MorphIconName = "volume" | "bell-alert" | "eye-slash" | "fullscreen" | "plus-close" | "plus-check" | "plus-minus" | "minus-check" | "play-pause" | "chevron" | "search-close"
export const morphPaths: Readonly<Record<MorphIconName, (progress: number) => string>>
export function morphPaint(name: MorphIconName, color: string): { fill: string; stroke: string; strokeWidth: number }
export function morphProgress(from: number, target: number, elapsed: number, snap: number): number
export const controlHeights: Readonly<Record<"xs" | "sm" | "default" | "lg", number>>
export const controlPadding: typeof controlHeights
export const spacing: Readonly<Record<"xxs" | "xs" | "sm" | "md" | "lg" | "xl" | "xxl", number>>
export const motionCurve: Readonly<{ ease: readonly [number, number, number, number]; spring: readonly number[] }>
export const motionDuration: Readonly<Record<"press" | "snap" | "release" | "ui" | "gentle" | "ambient", number>>
export const pressScale: Readonly<Record<"hover" | "press", number>>
export const colors: Readonly<Record<ColorMode, Readonly<Record<ColorRole, string>>>>
export const sharpRadii: typeof radii
export const subtleRadii: typeof radii
export const radius: number
export const radii: Readonly<Record<"xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl", number>>
export const fontFamilies: Readonly<{ sans: string; mono: string }>
export const breakpoints: Readonly<{ medium: number; large: number }>
export const typography: Readonly<Record<TypeRole, TypeMetrics>>
export function textStyle(role: TypeRole, width?: number): TextStyle
