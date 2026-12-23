import { breakpoints, typography } from "./tokens.js"

export { controls } from "./controls.js"

export {
  breakpoints,
  colors,
  controlHeights,
  controlPadding,
  spacing,
  fontFamilies,
  morphPaint,
  morphPaths,
  morphProgress,
  motionCurve,
  motionDuration,
  pressScale,
  radii,
  sharpRadii,
  subtleRadii,
  radius,
  typography,
} from "./tokens.js"

export function textStyle(role, width = 0) {
  const metrics = typography[role]
  let fontSize = metrics.fontSize
  if (width >= breakpoints.medium) {
    fontSize = metrics.fontSizeMedium ?? fontSize
  }
  if (width >= breakpoints.large) {
    fontSize = metrics.fontSizeLarge ?? fontSize
  }
  return {
    fontFamily: metrics.fontFamily,
    fontWeight: metrics.fontWeight,
    fontSize,
    lineHeight: fontSize * metrics.lineHeightRatio,
    letterSpacing: fontSize * metrics.trackingEm,
    textTransform: metrics.textTransform,
    fontVariant: [
      metrics.figures === "tabular" ? "tabular-nums" : "proportional-nums",
    ],
  }
}
