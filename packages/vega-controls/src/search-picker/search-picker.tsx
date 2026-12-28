"use client"

import { useState, type ReactNode } from "react"
import { css, html } from "react-strict-dom"

import { Button } from "../button/button"
import { useCompactTouch } from "../compact-touch"
import { Field } from "../field/field"
import { useControlsHost } from "../host"
import { hoverHandlers } from "../hover"
import { IconContext } from "../icon-context"
import { layers } from "../layers"
import { motion } from "../motion.css"
import { useOpenState } from "../open-state"
import type { OpenStateProps, RenderTrigger } from "../overlay.types"
import { Popover } from "../popover/popover"
import { searchPicker as recipe } from "../recipes"
import { Sheet } from "../sheet/sheet"
import { SheetTrigger } from "../sheet/sheet-trigger"
import { breaks, oneLine, roles } from "../text"
import { useFocusRing } from "../use-focus-ring"
import { colors, media, sizes, tints } from "../values.css"
import { OptionsList } from "./options-list"
import { matchingOptions, type SearchOption } from "./search-picker-model"

export type { SearchOption }

/** Choices most people want, over the list and outside the search. */
export type QuickOptions = Readonly<{
  label: string
  /** A small mark before each. */
  mark?: ReactNode
  options: readonly Readonly<{
    value: string
    label: string
    added: boolean
    onSelect: () => void
  }>[]
}>

export type SearchPickerProps<Value extends string> = OpenStateProps & {
  /** Heads the sheet a phone opens it in ("Add language"). */
  title: string
  /** Names the search field and stands in it while it is empty ("Search languages"). */
  label: string
  /** How many there are, at the field's end, where the window has the room. */
  count?: string
  options: readonly SearchOption<Value>[]
  /** Values chosen already, in any case: their rows are ticked and take no press. */
  selected: readonly string[]
  quick?: QuickOptions
  /** What the list says when nothing matches. */
  empty: string
  onSelect: (value: Value) => void
  trigger: RenderTrigger
}

/** Adds something from a list too long to look through: a control that opens a search field over the list. */
export function SearchPicker<Value extends string>({
  title,
  label,
  count,
  options,
  selected,
  quick,
  empty,
  onSelect,
  trigger,
  ...openState
}: SearchPickerProps<Value>) {
  const { icons } = useControlsHost()
  const phone = useCompactTouch()
  const [open, setOpen] = useOpenState(openState)
  const [query, setQuery] = useState("")
  const chosen = new Set(selected.map((value) => value.toLowerCase()))
  function change(next: boolean) {
    if (!next) setQuery("")
    setOpen(next)
  }
  const panel = (
    <html.div style={[layers.column, phone && styles.phone]}>
      <html.div style={styles.search}>
        <Field
          start={icons.search}
          end={
            count !== undefined && (
              <html.span style={[roles.label, styles.count]}>{count}</html.span>
            )
          }
          value={query}
          onChange={setQuery}
          placeholder={label}
          label={label}
          autoFocus
          onEscape={() => change(false)}
        />
      </html.div>
      {quick !== undefined && quick.options.length > 0 && (
        <html.div style={[layers.column, styles.quick]}>
          <html.p style={[roles.label, styles.quickLabel]}>
            {quick.label}
          </html.p>
          <html.div style={[layers.row, styles.quickOptions]}>
            {quick.options.map((option) => (
              <Button
                key={option.value}
                variant="secondary"
                size="sm"
                grow={false}
                disabled={option.added}
                onPress={() => {
                  option.onSelect()
                  change(false)
                }}
              >
                {quick.mark}
                <html.span style={roles.label}>{option.label}</html.span>
              </Button>
            ))}
          </html.div>
        </html.div>
      )}
      <OptionsList
        label={label}
        options={matchingOptions(options, query)}
        fill={phone}
        render={(option) => (
          <OptionRow
            key={option.value}
            option={option}
            added={chosen.has(option.value.toLowerCase())}
            touch={phone}
            onSelect={() => {
              onSelect(option.value)
              change(false)
            }}
          />
        )}
        empty={
          <html.p style={[roles.note, breaks.pretty, styles.empty]}>
            {empty}
          </html.p>
        }
      />
    </html.div>
  )
  if (phone)
    return (
      <>
        <SheetTrigger>
          {trigger({ open, onPress: () => change(!open) })}
        </SheetTrigger>
        <Sheet title={title} rest="tall" open={open} onOpenChange={change}>
          {panel}
        </Sheet>
      </>
    )
  return (
    <Popover
      label={label}
      open={open}
      onOpenChange={change}
      width={recipe.width}
      trigger={trigger}
    >
      {panel}
    </Popover>
  )
}

function OptionRow({
  option: { label, description, meta },
  added,
  touch,
  onSelect,
}: {
  option: SearchOption
  added: boolean
  touch: boolean
  onSelect: () => void
}) {
  const { icons } = useControlsHost()
  const [hovered, setHovered] = useState(false)
  const { ring, handlers } = useFocusRing()
  return (
    <html.button
      type="button"
      role="option"
      aria-selected={added}
      disabled={added}
      onClick={onSelect}
      {...hoverHandlers(setHovered)}
      {...handlers}
      style={[
        layers.row,
        styles.option,
        touch && styles.optionTouch,
        hovered && !added && !touch && styles.optionHover,
        added && styles.optionAdded,
      ]}
    >
      <html.span style={[roles.label, styles.optionLabel]}>{label}</html.span>
      {description !== undefined && (
        <html.div style={styles.optionDescription}>
          <html.span style={[roles.caption, oneLine]}>{description}</html.span>
        </html.div>
      )}
      <html.div style={[layers.row, styles.optionEnd]}>
        {meta !== undefined && (
          <html.span style={[roles.data, styles.muted]}>{meta}</html.span>
        )}
        {added && (
          <IconContext
            value={{ size: recipe.tick, color: tints.searchPickerTick }}
          >
            {icons.chosen}
          </IconContext>
        )}
      </html.div>
      <html.div style={[layers.inert, styles.ringRoom]}>{ring}</html.div>
    </html.button>
  )
}

const styles = css.create({
  phone: { width: "100%", flexGrow: 1, flexBasis: 0, minHeight: 0 },
  search: {
    paddingInline: sizes.searchPickerPaddingX,
    paddingTop: sizes.searchPickerFieldTop,
    paddingBottom: sizes.searchPickerFieldBottom,
  },
  count: {
    display: { default: "none", [media.smUp]: "flex" },
    paddingInlineEnd: sizes.searchPickerCountEnd,
    color: colors.mutedForeground,
  },
  quick: {
    gap: sizes.searchPickerQuickGap,
    paddingInline: sizes.searchPickerPaddingX,
    paddingTop: sizes.searchPickerQuickTop,
    paddingBottom: sizes.searchPickerQuickBottom,
  },
  quickLabel: { margin: 0, color: colors.mutedForeground },
  quickOptions: { flexWrap: "wrap", gap: sizes.searchPickerQuickGap },
  option: {
    boxSizing: "border-box",
    position: "relative",
    alignItems: "center",
    gap: sizes.searchPickerOptionGap,
    width: "100%",
    flexShrink: 0,
    minHeight: {
      default: sizes.searchPickerOptionHeight,
      [media.coarse]: sizes.searchPickerOptionTouchHeight,
    },
    paddingInline: sizes.searchPickerPaddingX,
    paddingBlock: sizes.searchPickerOptionPaddingY,
    borderWidth: 0,
    backgroundColor: "transparent",
    textAlign: "start",
    outlineStyle: "none",
    cursor: "pointer",
    transitionProperty: "background-color, opacity",
    transitionDuration: motion.snapDuration,
    transitionTimingFunction: motion.easeOut,
  },
  optionTouch: { minHeight: sizes.searchPickerOptionTouchHeight },
  optionHover: { backgroundColor: tints.searchPickerHover },
  optionAdded: { opacity: sizes.searchPickerAddedOpacity, cursor: "default" },
  optionLabel: { color: tints.searchPickerLabel },
  optionDescription: {
    flexShrink: 1,
    minWidth: 0,
    color: tints.searchPickerDetail,
  },
  optionEnd: {
    alignItems: "center",
    gap: sizes.searchPickerOptionGap,
    flexShrink: 0,
    marginInlineStart: "auto",
  },
  muted: { color: colors.mutedForeground },
  ringRoom: {
    position: "absolute",
    top: sizes.searchPickerRingInset,
    right: sizes.searchPickerRingInset,
    bottom: sizes.searchPickerRingInset,
    left: sizes.searchPickerRingInset,
  },
  empty: {
    margin: 0,
    paddingInline: sizes.searchPickerPaddingX,
    paddingBlock: sizes.searchPickerEmptyPaddingY,
    color: colors.mutedForeground,
  },
})
