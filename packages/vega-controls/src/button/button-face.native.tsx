import {
  Children,
  Fragment,
  isValidElement,
  type ComponentProps,
  type ReactNode,
} from "react"
import { css, html } from "react-strict-dom"

import { IconContext } from "../icon-context"
import { layers } from "../layers"
import { motion, scales } from "../motion.css"
import { focusRing, button as recipe } from "../recipes"
import { oneLine, roles } from "../text.native"
import { colors, sizes, text, tints } from "../values.css"
import type { ButtonProps, ButtonSize, ButtonVariant } from "./button.types"

/** What the host tracks, and what the caller says, about the button now. */
export type ButtonFaceState = Readonly<{
  hovered: boolean
  held: boolean
  focused: boolean
}>

/** The side of a split button this one is; the other side of it is the seam. */
export type SplitEdge = "start" | "end"

export type ButtonFaceProps = Pick<
  ButtonProps,
  | "icon"
  | "startIcon"
  | "endIcon"
  | "pressed"
  | "current"
  | "expanded"
  | "grow"
  | "align"
  | "disabled"
  | "pending"
> & {
  variant: ButtonVariant
  size: ButtonSize
  state: ButtonFaceState
  edge?: SplitEdge
  /** The action half of this split is hovered or focused, so its outline owns the seam. */
  actionLit?: boolean
  children: ReactNode
}

/**
 * A button's whole visible part: box, padding, glyph size, label, every state's colours and its answer to the pointer,
 * from the tokens' `button` recipe. The host around it (`button.native.tsx`) handles presses, focus and hover and draws nothing.
 */
export function ButtonFace({
  variant,
  size,
  icon,
  startIcon,
  endIcon,
  pressed,
  current,
  expanded,
  grow,
  align,
  disabled,
  pending,
  state,
  edge,
  actionLit = false,
  children,
}: ButtonFaceProps) {
  const idle = disabled || pending
  const held = state.held && !idle
  const lit = held || (state.hovered && !idle)
  const focused = state.focused && !idle
  const outlined = variant === "overlay" && !pending
  const bare = variant === "quiet" && !icon && !pending
  // An open panel hangs from its button, so that button keeps still; so does one the keyboard is on. A half of a
  // split moves as a whole (`SplitHalfFace`).
  const moves = !idle && !expanded && !focused && edge === undefined
  const grows = lit && grow !== false && variant !== "quiet"
  const ghostLit =
    variant === "ghost" && (lit || pressed || current || expanded)
  const content = (
    <IconContext
      value={{
        color: raw[ghostLit ? "secondary" : variant],
        size: recipe[size].glyph,
      }}
    >
      {children}
    </IconContext>
  )
  return (
    <html.div
      style={[
        base.root,
        gaps[size],
        icon ? squares[size] : boxes[size],
        !icon && startIcon !== undefined && startSides[size],
        !icon && endIcon !== undefined && endSides[size],
        bare && base.bare,
        align === "start" && base.start,
        labels[ghostLit ? "secondary" : variant],
        pending
          ? fills.pending
          : fillOf(variant, {
              lit,
              held,
              pressed: !!pressed,
              expanded: !!expanded,
            }),
        outlined && edge === "end" && base.overlaps,
        disabled && !pending && base.disabled,
        answer.motion,
        held && answer.pressing,
        focused && answer.instant,
        answer.rest,
        moves && grows && answer.grown,
        moves && held && answer.drawnIn,
      ]}
    >
      {outlined && (
        <>
          <html.div
            style={[
              layers.fill,
              layers.inert,
              answer.tint,
              fills.overlay,
              lit && fills.overlayLit,
              expanded && fills.accent,
            ]}
          />
          {!focused && (
            <html.div
              style={[
                layers.fill,
                layers.inert,
                outline.edge,
                answer.fade,
                expanded ? outline.open : lit ? outline.lit : outline.rest,
                edge === "start" && !actionLit && outline.noEnd,
                edge === "end" && actionLit && outline.noStart,
              ]}
            />
          )}
        </>
      )}
      {focused && (
        <>
          <html.div
            style={[
              layers.fill,
              layers.inert,
              outline.edge,
              focus.edge,
              bare && focus.sides(EDGE_SIDES),
              variant === "danger" && focus.edgeDanger,
            ]}
          />
          <html.div
            style={[
              layers.inert,
              focus.place(RING_INSET),
              bare && focus.sides(RING_SIDES),
              focus.ring,
              variant === "danger" && focus.ringDanger,
            ]}
          />
        </>
      )}
      {edge === "end" &&
        !pending &&
        (variant === "primary" ||
          variant === "secondary" ||
          variant === "danger") && (
          <html.div style={[layers.inert, seams.line, seams[variant]]} />
        )}
      {outlined || pending ? (
        <html.div style={[base.content, gaps[size], pending && base.unseen]}>
          {content}
        </html.div>
      ) : (
        content
      )}
    </html.div>
  )
}

/** What a button holds: its icons and its label, plain text in the button's type and anything else as given. */
export function ButtonContents({
  size,
  icon,
  startIcon,
  endIcon,
  labelLayout,
  trailingText,
  underline,
  children,
}: Pick<
  ButtonProps,
  "icon" | "startIcon" | "endIcon" | "labelLayout" | "trailingText" | "children"
> & {
  size: ButtonSize
  /** Whether the line under the words shows. Left out, it has none. */
  underline?: boolean
}) {
  const lined = underline !== undefined && !icon
  const type = [
    labelType.face,
    icon ? labelType.md : labelType[size],
    base.words,
    oneLine,
    lined && base.lined,
  ]
  if (labelLayout) {
    const detail = labelLayout === "status" ? null : labelLayout.detail
    return (
      <>
        <html.div
          style={[
            base.content,
            gaps[size],
            detail === null ? status.fitted : status.fittedDetail,
          ]}
        >
          {startIcon}
          <html.div style={status.lines}>
            {runs(children, [
              labelType.face,
              detail === null ? [status.value, statusShift] : status.detail,
            ])}
            {detail !== null && (
              <html.span style={[labelType.face, status.detail, status.faint]}>
                {detail}
              </html.span>
            )}
          </html.div>
        </html.div>
        {trailingText && <Trailing>{trailingText}</Trailing>}
      </>
    )
  }
  return (
    <>
      {startIcon}
      {runs(children, type)}
      {lined && (
        <html.div
          style={[
            layers.inert,
            base.underline(
              UNDERLINE_TOP[size],
              beside(size, startIcon),
              beside(size, endIcon)
            ),
            !underline && base.unseen,
          ]}
        />
      )}
      {trailingText && <Trailing>{trailingText}</Trailing>}
      {endIcon}
    </>
  )
}

function Trailing({ children }: { children: string }) {
  return (
    <html.div style={base.trailing}>
      <html.span style={[roles.metadata, oneLine]}>{children}</html.span>
    </html.div>
  )
}

type Styles = ComponentProps<typeof html.span>["style"]

/** Neighbouring strings and numbers become one run of text; elements stay as they are. */
function runs(children: ReactNode, style: Styles) {
  const parts = Children.toArray(children)
  const plain = (part: ReactNode) =>
    typeof part === "string" || typeof part === "number"
  if (parts.length > 0 && parts.every(plain))
    return <html.span style={style}>{parts.join("")}</html.span>
  return parts.map((part, index) =>
    plain(part) ? (
      <html.span key={`text-${index}`} style={style}>
        {part}
      </html.span>
    ) : (
      <Fragment key={isValidElement(part) ? part.key : index}>{part}</Fragment>
    )
  )
}

/** One half of a split button and everything it holds: it grows out from the seam and presses in towards it. */
export function SplitHalfFace({
  edge,
  state,
  still,
  children,
}: {
  edge: SplitEdge
  state: ButtonFaceState
  still: boolean
  children: ReactNode
}) {
  return (
    <html.div
      style={[
        half.root,
        edge === "start" ? half.start : half.end,
        state.focused && half.raised,
        answer.settles,
        state.held && answer.settling,
        answer.rest,
        !still && state.hovered && answer.grown,
        !still && state.held && answer.drawnIn,
      ]}
    >
      {children}
    </html.div>
  )
}

function fillOf(
  variant: ButtonVariant,
  {
    lit,
    held,
    pressed,
    expanded,
  }: { lit: boolean; held: boolean; pressed: boolean; expanded: boolean }
) {
  switch (variant) {
    case "primary":
      return lit ? fills.primaryLit : fills.primary
    case "secondary":
      if (expanded) return fills.secondaryLit
      return held || pressed
        ? fills.secondaryHeld
        : lit
          ? fills.secondaryLit
          : fills.secondary
    case "ghost":
      return lit || pressed || expanded ? fills.accent : fills.none
    case "danger":
      return lit ? fills.dangerLit : fills.danger
    case "overlay":
    case "quiet":
      return fills.none
  }
}

/** The label colours again, as the plain values an icon's drawing takes. */
const raw = {
  primary: colors.primaryForeground,
  secondary: colors.foreground,
  overlay: colors.foreground,
  ghost: tints.buttonGhostLabel,
  quiet: colors.primary,
  danger: tints.buttonDangerLabel,
}

const base = css.create({
  root: {
    position: "relative",
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: sizes.buttonBorderWidth,
    borderStyle: "solid",
    borderColor: "transparent",
  },
  start: { justifyContent: "flex-start" },
  bare: { paddingInlineStart: 0, paddingInlineEnd: 0 },
  words: { flexShrink: 1, minWidth: 0 },
  // Keeps the line inside the fitted label, which clips, under the smallest type too.
  lined: { paddingBlock: `${recipe.quiet.underlineOffset / 2}px` },
  underline: (top: string, left: string, right: string) => ({
    position: "absolute",
    top,
    left,
    right,
    height: `${recipe.quiet.underlineWidth}px`,
    backgroundColor: colors.primary,
  }),
  disabled: { opacity: sizes.buttonDisabledOpacity },
  // Placed, so it paints over an outlined button's plate.
  content: {
    position: "relative",
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 1,
    minWidth: 0,
  },
  unseen: { opacity: 0 },
  trailing: { opacity: sizes.buttonTrailingOpacity },
  // An outlined pair shares one hairline.
  overlaps: { marginInlineStart: `-${sizes.buttonBorderWidth}` },
})

const half = css.create({
  root: {
    display: "flex",
    flexDirection: "row",
    alignItems: "stretch",
    zIndex: 0,
  },
  start: { flexShrink: 1, transformOrigin: "right" },
  end: { flexShrink: 0, transformOrigin: "left" },
  // Its focus ring lies over the other half.
  raised: { zIndex: 1 },
})

const boxes = css.create({
  xs: {
    height: sizes.buttonXsHeight,
    paddingInlineStart: sizes.buttonXsPaddingX,
    paddingInlineEnd: sizes.buttonXsPaddingX,
  },
  sm: {
    height: sizes.buttonSmHeight,
    paddingInlineStart: sizes.buttonSmPaddingX,
    paddingInlineEnd: sizes.buttonSmPaddingX,
  },
  md: {
    height: sizes.buttonMdHeight,
    paddingInlineStart: sizes.buttonMdPaddingX,
    paddingInlineEnd: sizes.buttonMdPaddingX,
  },
  lg: {
    height: sizes.buttonLgHeight,
    paddingInlineStart: sizes.buttonLgPaddingX,
    paddingInlineEnd: sizes.buttonLgPaddingX,
  },
})
const squares = css.create({
  xs: { height: sizes.buttonXsHeight, width: sizes.buttonXsHeight },
  sm: { height: sizes.buttonSmHeight, width: sizes.buttonSmHeight },
  md: { height: sizes.buttonMdHeight, width: sizes.buttonMdHeight },
  lg: { height: sizes.buttonLgHeight, width: sizes.buttonLgHeight },
})
const startSides = css.create({
  xs: { paddingInlineStart: sizes.buttonXsIconSidePadding },
  sm: { paddingInlineStart: sizes.buttonSmIconSidePadding },
  md: { paddingInlineStart: sizes.buttonMdIconSidePadding },
  lg: { paddingInlineStart: sizes.buttonLgIconSidePadding },
})
const endSides = css.create({
  xs: { paddingInlineEnd: sizes.buttonXsIconSidePadding },
  sm: { paddingInlineEnd: sizes.buttonSmIconSidePadding },
  md: { paddingInlineEnd: sizes.buttonMdIconSidePadding },
  lg: { paddingInlineEnd: sizes.buttonLgIconSidePadding },
})
const gaps = css.create({
  xs: { gap: sizes.buttonXsGap },
  sm: { gap: sizes.buttonSmGap },
  md: { gap: sizes.buttonMdGap },
  lg: { gap: sizes.buttonLgGap },
})

const labelType = css.create({
  face: {
    fontFamily: text.labelNativeFamily,
    fontWeight: text.labelNativeWeight,
  },
  xs: {
    fontSize: sizes.buttonXsFontSize,
    lineHeight: sizes.buttonXsLineHeight,
  },
  sm: {
    fontSize: sizes.buttonSmFontSize,
    lineHeight: sizes.buttonSmLineHeight,
  },
  md: {
    fontSize: sizes.buttonMdFontSize,
    lineHeight: sizes.buttonMdLineHeight,
  },
  lg: {
    fontSize: sizes.buttonLgFontSize,
    lineHeight: sizes.buttonLgLineHeight,
  },
})

const status = css.create({
  fitted: { maxWidth: sizes.buttonStatusMaxWidth },
  fittedDetail: { maxWidth: sizes.buttonStatusDetailMaxWidth },
  lines: {
    display: "flex",
    flexDirection: "column",
    flexShrink: 1,
    alignItems: "center",
  },
  value: {
    fontSize: sizes.buttonStatusFontSize,
    lineHeight: sizes.buttonStatusLineHeight,
    fontVariant: "tabular-nums",
    textAlign: "center",
    lineClamp: 2,
  },
  detail: {
    fontSize: sizes.buttonStatusDetailFontSize,
    lineHeight: sizes.buttonStatusLineHeight,
    fontVariant: "tabular-nums",
    textAlign: "center",
    lineClamp: 1,
  },
  faint: { opacity: sizes.buttonStatusDetailOpacity },
})

const labels = css.create({
  primary: { color: colors.primaryForeground },
  secondary: { color: colors.foreground },
  overlay: { color: colors.foreground },
  ghost: { color: tints.buttonGhostLabel },
  quiet: { color: colors.primary },
  danger: { color: tints.buttonDangerLabel },
})

const fills = css.create({
  none: { backgroundColor: "transparent" },
  accent: { backgroundColor: colors.accent },
  pending: { backgroundColor: tints.buttonPendingFill },
  primary: { backgroundColor: colors.primary },
  primaryLit: { backgroundColor: tints.buttonPrimaryHoverFill },
  secondary: { backgroundColor: tints.buttonSecondaryFill },
  secondaryLit: { backgroundColor: tints.buttonSecondaryHoverFill },
  secondaryHeld: { backgroundColor: tints.buttonSecondaryPressedFill },
  danger: { backgroundColor: tints.buttonDangerFill },
  dangerLit: { backgroundColor: tints.buttonDangerHoverFill },
  overlay: { backgroundColor: tints.buttonOverlayFill },
  overlayLit: { backgroundColor: tints.buttonOverlayHoverFill },
})

/** Onest's own line height, in ems. */
const NATURAL_LINE = 1.275
/** A fitted label's line is shorter than its font's own: half of what it lacks puts the text where CSS centres it. */
const lacking = NATURAL_LINE - recipe.status.lineHeight / recipe.status.fontSize
const { statusShift } = css.create({
  statusShift: { position: "relative", top: `${+(lacking / 2).toFixed(4)}em` },
})

/** Onest's ascent, in ems. */
const ASCENT = 0.97
/** React Native draws a text's own underline at a distance of its font's, so the line is a box under the baseline. */
const underlineTop = ({
  fontSize,
  lineHeight,
}: {
  fontSize: number
  lineHeight: number
}) => {
  const { underlineOffset } = recipe.quiet
  const baseline =
    (lineHeight - NATURAL_LINE * fontSize) / 2 + ASCENT * fontSize
  return `${Math.round((underlineOffset / 2 + baseline + underlineOffset) * 2) / 2}px`
}
/** The room an icon takes beside the words, which the line under them leaves out. */
const beside = (size: ButtonSize, icon: ReactNode) =>
  icon === undefined ? "0px" : `${recipe[size].glyph + recipe[size].gap}px`
const UNDERLINE_TOP = {
  xs: underlineTop(recipe.xs),
  sm: underlineTop(recipe.sm),
  md: underlineTop(recipe.md),
  lg: underlineTop(recipe.lg),
}

/** An overlay button's hairline: its own layer over the border, faded, so its change runs with the plate's. */
const outline = css.create({
  edge: {
    top: `-${sizes.buttonBorderWidth}`,
    right: `-${sizes.buttonBorderWidth}`,
    bottom: `-${sizes.buttonBorderWidth}`,
    left: `-${sizes.buttonBorderWidth}`,
    borderWidth: sizes.buttonBorderWidth,
    borderStyle: "solid",
    borderColor: colors.white,
  },
  rest: { opacity: sizes.buttonOverlayBorderOpacity },
  lit: { opacity: sizes.buttonOverlayHoverBorderOpacity },
  open: { borderColor: colors.ring, opacity: 1 },
  noEnd: { borderRightColor: "transparent" },
  noStart: { borderLeftColor: "transparent" },
})

const seams = css.create({
  line: {
    position: "absolute",
    top: `-${sizes.buttonBorderWidth}`,
    bottom: `-${sizes.buttonBorderWidth}`,
    left: `-${sizes.buttonBorderWidth}`,
    width: sizes.buttonBorderWidth,
  },
  primary: { backgroundColor: tints.buttonPrimarySeam },
  secondary: { backgroundColor: tints.buttonSecondarySeam },
  danger: { backgroundColor: tints.buttonDangerSeam },
})

/**
 * The focus ring, around the border, and the ring's colour over the border. Both are layers of their own: a colour on
 * the button's own border moves its fill to another layer, which would then fade in from nothing as the focus leaves.
 */
const focus = css.create({
  place: (inset: string) => ({
    position: "absolute",
    top: inset,
    right: inset,
    bottom: inset,
    left: inset,
  }),
  /** Clear of the words of a button that has no sides of its own. */
  sides: (inset: string) => ({ right: inset, left: inset }),
  ring: {
    borderWidth: sizes.buttonFocusWidth,
    borderStyle: "solid",
    borderColor: tints.focusRing,
  },
  ringDanger: { borderColor: tints.focusRingDanger },
  edge: { borderColor: colors.ring },
  edgeDanger: { borderColor: tints.focusRingDanger },
})
const RING_INSET = `-${recipe.borderWidth + recipe.focus.width}px`
const EDGE_SIDES = `-${recipe.borderWidth + focusRing.sideRoom}px`
const RING_SIDES = `-${recipe.borderWidth + recipe.focus.width + focusRing.sideRoom}px`

/** How the face answers: colours on `snap`; in on a press at once, out and back on the spring. The keyboard moves nothing. */
export const answer = css.create({
  motion: {
    transitionProperty: "background-color, transform, opacity",
    transitionDuration: `${motion.snapDuration}, ${motion.uiDuration}, ${motion.snapDuration}`,
    transitionTimingFunction: `${motion.easeOut}, ${motion.settle}, linear`,
  },
  pressing: {
    transitionDuration: `${motion.snapDuration}, ${motion.pressDuration}, ${motion.snapDuration}`,
  },
  instant: { transitionDuration: "0ms" },
  tint: {
    transitionProperty: "background-color",
    transitionDuration: motion.snapDuration,
    transitionTimingFunction: motion.easeOut,
  },
  fade: {
    transitionProperty: "opacity",
    transitionDuration: motion.snapDuration,
    transitionTimingFunction: motion.easeOut,
  },
  settles: {
    transitionProperty: "transform",
    transitionDuration: motion.uiDuration,
    transitionTimingFunction: motion.settle,
  },
  settling: { transitionDuration: motion.pressDuration },
  rest: { transform: "scale(1)" },
  grown: { transform: `scale(${scales.actionHover})` },
  drawnIn: { transform: `scale(${scales.actionPress})` },
})
