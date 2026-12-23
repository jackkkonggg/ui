import { css, html } from "react-strict-dom"

import { Caret, Facts, Fitted } from "../fitted"
import { useControlsHost } from "../host"
import { IconContext } from "../icon-context"
import { layers } from "../layers"
import { select as recipe } from "../recipes"
import { breaks, oneLine, roles } from "../text"
import { Tooltip } from "../tooltip/tooltip"
import { colors, media, sizes, text, tints } from "../values.css"
import { selectedLabel } from "./select-model"
import type { SelectOption, SelectProps } from "./select.types"

/** The trigger's box, for the element that takes its press. */
export const triggerFace = css.create({
  box: {
    position: "relative",
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: sizes.selectGap,
    height: sizes.selectTouchHeight,
    paddingInline: sizes.selectPaddingX,
    paddingBlock: 0,
    minWidth: 0,
    borderWidth: sizes.selectBorderWidth,
    borderStyle: "solid",
    borderColor: { default: colors.input, ":focus-visible": colors.ring },
    backgroundColor: "transparent",
    color: colors.foreground,
  },
  /** A finger still gets the full height. */
  compact: {
    height: {
      default: sizes.selectHeight,
      [media.coarse]: sizes.selectTouchHeight,
    },
  },
  hovered: { backgroundColor: tints.selectTriggerHover },
  open: {
    borderColor: {
      default: tints.selectTriggerOpenBorder,
      ":focus-visible": colors.ring,
    },
  },
  focused: { borderColor: colors.ring },
  disabled: { opacity: sizes.selectDisabledOpacity },
  fits: { maxWidth: sizes.selectMaxWidth },
  fills: { width: "100%", maxWidth: "100%" },
})

/** What the trigger holds: the chosen option's label, its detail, and the caret. */
export function TriggerContents({
  options,
  value,
  label,
  compact = false,
  fullWidth = false,
  open,
  caret = true,
}: Pick<
  SelectProps,
  "options" | "value" | "label" | "compact" | "fullWidth"
> & {
  open: boolean
  /** False keeps the caret's place empty, for a trigger that cannot be pressed yet. */
  caret?: boolean
}) {
  const detail = options.find((option) => option.value === value)?.triggerDetail
  const content = (
    <>
      <html.span
        style={[
          compact ? roles.labelStrong : [roles.bodyStrong, trigger.large],
          trigger.label,
          oneLine,
        ]}
      >
        {selectedLabel(options, value, label)}
      </html.span>
      {Boolean(detail) && (
        <html.span
          style={[
            roles.labelStrong,
            trigger.detail,
            oneLine,
            compact && trigger.roomyOnly,
          ]}
        >
          {detail}
        </html.span>
      )}
    </>
  )
  return (
    <>
      {fullWidth ? (
        content
      ) : (
        <Fitted gap={recipe.gap} maxWidth={recipe.labelMaxWidth}>
          {content}
        </Fitted>
      )}
      <html.div style={trigger.caret}>
        {caret && (
          <IconContext value={{ color: colors.mutedForeground }}>
            <Caret open={open} size={recipe.glyph} />
          </IconContext>
        )}
      </html.div>
    </>
  )
}

/** The list's box; `popupFace` draws its panel. */
export const optionFace = css.create({
  row: {
    position: "relative",
    display: "flex",
    flexDirection: "column",
    boxSizing: "border-box",
    gap: sizes.selectOptionGap,
    paddingBlock: sizes.selectOptionPaddingY,
    paddingInlineStart: sizes.selectOptionPaddingStart,
    paddingInlineEnd: sizes.selectOptionPaddingEnd,
    borderInlineStartWidth: sizes.selectEdgeWidth,
    borderInlineStartStyle: "solid",
    borderInlineStartColor: "transparent",
    cursor: "pointer",
    userSelect: "none",
    outline: "none",
  },
  highlighted: { backgroundColor: tints.selectHighlight },
  chosen: {
    backgroundColor: tints.selectChosen,
    borderInlineStartColor: colors.foreground,
  },
  disabled: { opacity: sizes.selectDisabledOpacity, pointerEvents: "none" },
  /** In a sheet: a touch height, a rule under each, and no edge. */
  touch: {
    justifyContent: "center",
    minHeight: sizes.menuSheetRowHeight,
    paddingInlineStart: 0,
    borderInlineStartWidth: 0,
    backgroundColor: "transparent",
    borderBottomWidth: sizes.menuRuleWidth,
    borderBottomStyle: "solid",
    borderBottomColor: colors.border,
  },
})

/** An option's words, and its tick when chosen. */
export function OptionContents({
  option,
  chosen,
  inlineNote = false,
  onEscape,
}: {
  option: SelectOption
  chosen: boolean
  /** Writes the option's note under its label, where nothing hovers. */
  inlineNote?: boolean
  /** Escape pressed while the note shows. */
  onEscape?: () => void
}) {
  const { icons } = useControlsHost()
  const tick = chosen && (
    <html.div style={[layers.inert, parts.tick]}>
      <IconContext value={{ size: recipe.tick, color: colors.foreground }}>
        {icons.check}
      </IconContext>
    </html.div>
  )
  const { facts = [], detail } = option
  return (
    <>
      <html.div style={[parts.title, !chosen && parts.soft]}>
        <html.div style={parts.label}>
          <html.span style={[roles.labelStrong, breaks.pretty, parts.words]}>
            {option.label}
          </html.span>
        </html.div>
        {!inlineNote && option.description !== undefined && (
          <html.div
            role="img"
            aria-label={`About ${option.label}`}
            style={parts.note}
          >
            <Tooltip content={option.description} onEscape={onEscape} wrap>
              <IconContext
                value={{ size: recipe.glyph, color: tints.selectNote }}
              >
                {icons.info}
              </IconContext>
            </Tooltip>
          </html.div>
        )}
      </html.div>
      {inlineNote && Boolean(option.description) && (
        <html.span style={[roles.caption, parts.muted]}>
          {option.description}
        </html.span>
      )}
      {facts.length > 0 && (
        <html.div style={parts.facts}>
          <Facts
            fontSize={CAPTION_POINTS}
            ruleColor={colors.foreground}
            items={facts.map((fact) => (
              <html.span key={fact} style={[roles.caption, parts.words]}>
                {fact}
              </html.span>
            ))}
          />
        </html.div>
      )}
      {facts.length === 0 && detail !== undefined && (
        <html.span style={[roles.caption, parts.words, parts.faint]}>
          {detail}
        </html.span>
      )}
      {tick}
    </>
  )
}

const CAPTION_POINTS = Number.parseFloat(text.captionSize)

const trigger = css.create({
  label: { minWidth: 0, flexShrink: 1, color: colors.foreground },
  large: {
    fontSize: sizes.selectLargeFontSize,
    lineHeight: sizes.selectLargeLineHeight,
  },
  detail: {
    flexShrink: 0,
    marginInlineStart: "auto",
    maxWidth: sizes.selectDetailMaxWidth,
    fontSize: text.metadataSize,
    color: tints.selectTriggerDetail,
  },
  /** A row of controls on a phone has no room for it. */
  roomyOnly: {
    display: { default: "none", [media.smUp]: "block" },
  },
  caret: {
    display: "flex",
    flexShrink: 0,
    width: sizes.selectGlyph,
    height: sizes.selectGlyph,
    color: colors.mutedForeground,
  },
})

const parts = css.create({
  words: { color: colors.foreground },
  muted: { color: colors.mutedForeground },
  title: {
    display: "flex",
    flexDirection: "row",
    alignItems: "flex-start",
    gap: sizes.selectGap,
  },
  label: { flexGrow: 1, flexShrink: 1, minWidth: 0 },
  note: {
    marginTop: sizes.selectNoteTop,
    minHeight: text.labelStrongLineHeight,
    flexShrink: 0,
  },
  soft: { opacity: sizes.selectSoftOpacity },
  facts: { display: "flex", opacity: sizes.selectFactsOpacity },
  faint: { opacity: sizes.selectFactsOpacity },
  tick: {
    position: "absolute",
    right: sizes.selectTickInset,
    top: 0,
    bottom: 0,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
})
