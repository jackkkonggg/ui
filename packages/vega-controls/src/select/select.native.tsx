import { useRef, useState, type RefObject } from "react"
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type LayoutRectangle,
} from "react-native"
import { html } from "react-strict-dom"

import { answer } from "../button/button-face.native"
import { FocusRing } from "../focus-ring"
import { useControlsHost, type PanelKey } from "../host.native"
import { notePointer, notePress } from "../key-press.native"
import { createTypeahead } from "../list-keys"
import { measureInLayer } from "../measure.native"
import { useOpenState } from "../open-state"
import type { OverlayAlign } from "../overlay.types"
import { clamp, placeAnchored, type Size } from "../placement"
import {
  createListClaim,
  ListPanel,
  type PopupExit,
  type PopupPlace,
} from "../popup/popup.native"
import { usePresence } from "../presence"
import { popup, select as recipe } from "../recipes"
import { Sheet } from "../sheet/sheet"
import {
  OptionContents,
  optionFace,
  TriggerContents,
  triggerFace,
} from "./select-face"
import { selectKey, selectOpened, type SelectOutcome } from "./select-model"
import type { SelectOption, SelectProps } from "./select.types"

export type * from "./select.types"

/**
 * React Native: the trigger, and its list in the window's overlay layer, or in a sheet where the window is as narrow as
 * a phone's. The list opens with the chosen option highlighted and in view, holds the keyboard (`selectKey`), and gives
 * it back to the trigger as it closes.
 */
export function Select({
  onValueChange,
  disabled = false,
  align = "start",
  testId,
  ...props
}: SelectProps) {
  const {
    label,
    options,
    value,
    compact: small = false,
    fullWidth = false,
  } = props
  const { useCompact, useTouch, useOverlay, OverlayPortal } = useControlsHost()
  const [open, setOpen] = useOpenState(props)
  const [hovered, setHovered] = useState(false)
  const [held, setHeld] = useState(false)
  const [focused, setFocused] = useState(false)
  const byKeyboard = useRef(false)
  const touch = useTouch()
  const compact = useCompact()
  const { area, log } = useOverlay()
  const presence = usePresence(open && !compact)
  const anchor = useRef<View>(null)
  const lit = hovered && !disabled
  const moves = !open && !disabled && !focused
  function choose(next: string) {
    setOpen(false)
    if (next !== value) onValueChange(next)
  }
  return (
    <View
      ref={anchor}
      collapsable={false}
      style={[styles.slot, fullWidth && styles.fill]}
    >
      <Pressable
        testID={testId}
        role="button"
        aria-label={label}
        aria-expanded={open}
        disabled={disabled}
        onHoverIn={() => {
          byKeyboard.current = false
          notePointer()
          setHovered(true)
        }}
        onHoverOut={() => setHovered(false)}
        onPressIn={() => {
          notePress(byKeyboard.current)
          setHeld(!byKeyboard.current)
        }}
        onPressOut={() => setHeld(false)}
        onFocus={() => {
          byKeyboard.current = true
          setFocused(true)
        }}
        onBlur={() => {
          byKeyboard.current = false
          setFocused(false)
        }}
        onPress={() => {
          if (!open) log(`select ${label} open`)
          setOpen(!open)
        }}
        style={disabled ? undefined : styles.hand}
      >
        <html.div
          style={[
            triggerFace.box,
            small && !touch && triggerFace.compact,
            fullWidth ? triggerFace.fills : triggerFace.fits,
            lit && triggerFace.hovered,
            open && triggerFace.open,
            focused && triggerFace.focused,
            disabled && triggerFace.disabled,
            answer.motion,
            held && answer.pressing,
            focused && answer.instant,
            answer.rest,
            moves && lit && answer.grown,
            moves && held && answer.drawnIn,
          ]}
        >
          <TriggerContents {...props} open={open} />
          <FocusRing visible={focused} />
        </html.div>
      </Pressable>
      {compact ? (
        <Sheet title={label} open={open} onOpenChange={setOpen}>
          <View style={styles.sheetList}>
            {options.map((option) => (
              <OptionRow
                key={option.value}
                option={option}
                chosen={option.value === value}
                touch
                onPress={() => choose(option.value)}
              />
            ))}
          </View>
        </Sheet>
      ) : (
        presence.mounted && (
          <OverlayPortal>
            <SelectLayer
              {...{
                label,
                options,
                value,
                anchor,
                area,
                align,
                fullWidth,
              }}
              leaving={presence.leaving}
              onExited={presence.exited}
              onClose={() => setOpen(false)}
              onChoose={choose}
            />
          </OverlayPortal>
        )
      )}
    </View>
  )
}

function SelectLayer({
  label,
  options,
  value,
  anchor,
  area,
  align,
  fullWidth,
  leaving,
  onExited,
  onChoose,
  onClose,
}: PopupExit & {
  label: string
  options: readonly SelectOption[]
  value: string
  anchor: RefObject<View | null>
  area: RefObject<View | null>
  align: OverlayAlign
  /** The list is as wide as its trigger, which fills its container. */
  fullWidth: boolean
  onChoose: (value: string) => void
  onClose: () => void
}) {
  const { useOverlay, useCloseOnNavigation } = useControlsHost()
  const { frame, log, claimFocus } = useOverlay()
  const [highlighted, setHighlighted] = useState(() =>
    selectOpened(options, value)
  )
  const [place, setPlace] = useState<
    (PopupPlace & { maxHeight: number }) | null
  >(null)
  const [width, setWidth] = useState<number>(recipe.width)
  const [layer, setLayer] = useState<Size | null>(null)
  const [typeahead] = useState(() => createTypeahead())
  const [claim] = useState(() => createListClaim(claimFocus))
  const list = useRef<ScrollView>(null)
  // Each row's frame in the list, the list's natural size and how far it is scrolled: read to keep a row in view.
  const rows = useRef(new Map<number, LayoutRectangle>())
  const natural = useRef<Size | null>(null)
  const offset = useRef(0)

  async function placeList(panel: Size) {
    const measured = await measureInLayer(
      anchor.current,
      frame.current,
      area.current ?? frame.current
    )
    if (measured === null) return
    if (fullWidth && Math.abs(measured.anchor.width - width) > 0.5)
      // Its rows may take another height at this width, so it is placed once they are laid out.
      return setWidth(measured.anchor.width)
    const { origin, ...placed } = placeAnchored({
      ...measured,
      panel,
      side: "bottom",
      align,
      gap: recipe.offset,
      margin: popup.margin,
      cut: true,
    })
    const height = Math.min(panel.height, placed.maxHeight)
    // The list grows from its own edge, where a menu grows from its trigger's.
    setPlace({
      ...placed,
      origin: { ...origin, y: clamp(origin.y, 0, height) },
    })
    log(`select ${label} placed ${placed.side}`)
    if (highlighted !== null) reveal(highlighted, placed.maxHeight)
  }

  /** Scrolls the list just enough to show row `index` inside `visible` points. */
  function reveal(index: number, visible: number) {
    const row = rows.current.get(index)
    if (row === undefined) return
    const top = offset.current
    const target =
      row.y < top
        ? row.y
        : row.y + row.height > top + visible
          ? row.y + row.height - visible
          : top
    if (target !== top) list.current?.scrollTo({ y: target, animated: false })
  }

  function close(how: string) {
    if (leaving) return
    claim.release()
    log(`select ${label} close ${how}`)
    onClose()
  }
  const closeOnNavigation = useCloseOnNavigation(() => close("navigation"))

  function choose(next: string) {
    if (leaving) return
    claim.release()
    log(`select ${label} chose ${next}`)
    onChoose(next)
  }

  function apply(outcome: SelectOutcome) {
    if (outcome.close !== undefined) return close(outcome.close)
    if (outcome.choose !== undefined) return choose(outcome.choose)
    if (outcome.highlighted === highlighted) return
    log(
      `select ${label} highlight ${options[outcome.highlighted ?? -1]?.value ?? "none"}`
    )
    setHighlighted(outcome.highlighted)
    if (outcome.highlighted !== null && place !== null)
      reveal(outcome.highlighted, place.maxHeight)
  }

  function onKey(key: PanelKey) {
    if (leaving) return
    log(
      `select ${label} key ${key.shiftKey === true ? "Shift+" : ""}${key.key}`
    )
    apply(selectKey(options, highlighted, key, typeahead))
  }

  return (
    <View
      ref={closeOnNavigation}
      style={StyleSheet.absoluteFill}
      pointerEvents={leaving ? "none" : "auto"}
      onLayout={({ nativeEvent: { layout } }) => {
        const { width, height } = layout
        if (layer?.width === width && layer.height === height) return
        setLayer({ width, height })
        // The window resized while the list is open: it moves with its trigger.
        if (layer !== null && natural.current !== null)
          void placeList(natural.current)
      }}
    >
      <ListPanel
        look="ringed"
        claim={claim}
        place={place}
        leaving={leaving}
        onExited={onExited}
        onDismiss={() => close("outside")}
        onKey={onKey}
        style={{ width, maxHeight: place?.maxHeight }}
      >
        <ScrollView
          ref={list}
          scrollEventThrottle={16}
          onScroll={(event) => {
            offset.current = event.nativeEvent.contentOffset.y
          }}
        >
          <View
            onLayout={({ nativeEvent: { layout } }) => {
              const first = natural.current?.width !== layout.width
              natural.current = { width: layout.width, height: layout.height }
              if (first) void placeList(natural.current)
            }}
          >
            {options.map((option, index) => (
              <OptionRow
                key={option.value}
                option={option}
                chosen={option.value === value}
                highlighted={highlighted === index}
                onHover={(over) => {
                  if (leaving) return
                  if (!over)
                    setHighlighted((now) => (now === index ? null : now))
                  else if (option.disabled !== true) setHighlighted(index)
                }}
                onPress={() => choose(option.value)}
                onLayout={(row) => rows.current.set(index, row)}
              />
            ))}
          </View>
        </ScrollView>
      </ListPanel>
    </View>
  )
}

function OptionRow({
  option,
  chosen,
  highlighted = false,
  touch = false,
  onHover,
  onPress,
  onLayout,
}: {
  option: SelectOption
  chosen: boolean
  highlighted?: boolean
  touch?: boolean
  onHover?: (over: boolean) => void
  onPress: () => void
  onLayout?: (frame: LayoutRectangle) => void
}) {
  return (
    <Pressable
      focusable={false}
      disabled={option.disabled}
      onHoverIn={() => onHover?.(true)}
      onHoverOut={() => onHover?.(false)}
      onPress={() => {
        notePress(false)
        onPress()
      }}
      onLayout={(event) => onLayout?.(event.nativeEvent.layout)}
    >
      {({ pressed }) => (
        <html.div
          style={[
            optionFace.row,
            highlighted && !option.disabled && optionFace.highlighted,
            chosen && optionFace.chosen,
            touch && optionFace.touch,
            touch && pressed && optionFace.highlighted,
            option.disabled && optionFace.disabled,
          ]}
        >
          <OptionContents option={option} chosen={chosen} inlineNote={touch} />
        </html.div>
      )}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  slot: { alignSelf: "flex-start", maxWidth: "100%" },
  fill: { alignSelf: "stretch" },
  hand: { cursor: "pointer" },
  sheetList: { paddingHorizontal: recipe.sheetPaddingX },
})
