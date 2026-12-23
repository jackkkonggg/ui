import { useState, type ReactNode } from "react"
import {
  RadioCard,
  RadioGroup,
  Text,
  ToggleCard,
  useForeground,
} from "@jackkkonggg/vega-native/controls"
import { StyleSheet, View } from "react-native"

import { useControlsHost } from "../host.native"
import { IconContext } from "../icon-context"
import { tiles as recipe } from "../recipes"
import { Tooltip } from "../tooltip/tooltip"
import type { ChoiceTile, ChoiceTilesProps } from "./choice-tiles.types"

export type * from "./choice-tiles.types"

/** React Native: the library's cards as a set of choices, one or several of them on. */
export function ChoiceTiles({
  options,
  label,
  columns,
  toggles,
}: ChoiceTilesProps) {
  const { useTouch } = useControlsHost()
  const touch = useTouch()
  const [width, setWidth] = useState(0)
  const wraps = columns === undefined
  const gap = wraps ? recipe.wrapGap : recipe.gap
  const across = wraps
    ? Math.min(
        options.length,
        Math.floor((width + gap) / (recipe.minWidth + gap))
      )
    : columns
  const cards = options.map((option) => (
    <Tile
      key={option.id}
      option={option}
      toggle={toggles}
      fit={columns === "fit"}
      touch={touch}
    />
  ))
  // Explicit rows keep the last few cards aligned with the columns above them.
  const content =
    columns === "fit" ? (
      <View style={styles.row}>{cards}</View>
    ) : across === "fit" || across < 1 ? (
      // The first frame, before its width is known.
      <View style={styles.wraps}>
        {cards.map((card) => (
          <View key={card.key} style={styles.grows}>
            {card}
          </View>
        ))}
      </View>
    ) : (
      Array.from({ length: Math.ceil(cards.length / across) }, (_, row) => (
        <View key={row} style={[styles.row, { gap }]}>
          {Array.from({ length: across }, (_, column) => (
            <View key={column} style={styles.cell}>
              {cards[row * across + column]}
            </View>
          ))}
        </View>
      ))
    )
  const measured = wraps ? (
    <View
      style={{ gap }}
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
    >
      {content}
    </View>
  ) : (
    content
  )
  if (toggles) return <View style={styles.rows}>{measured}</View>
  return (
    <RadioGroup
      aria-label={label}
      tabStops="all"
      value={options.find((option) => option.selected)?.id ?? null}
      onValueChange={(id) =>
        options.find((option) => option.id === id)?.onPress()
      }
      style={styles.rows}
    >
      {measured}
    </RadioGroup>
  )
}

function Tile({
  option,
  toggle,
  fit,
  touch,
}: {
  option: ChoiceTile
  toggle?: boolean
  fit: boolean
  touch: boolean
}) {
  const { id, text, label, unavailable, selected } = option
  const card = {
    layout: fit ? ("fit" as const) : ("fill" as const),
    style: touch ? styles.touch : undefined,
    labelStyle: styles.words,
    "aria-label": label ?? text,
    testID: option.testId,
    disabled: option.disabled || unavailable !== undefined,
    children: option.startIcon ? (
      [<Glyph key="icon">{option.startIcon}</Glyph>, text]
    ) : option.measure ? (
      <Text type="metadata" numberOfLines={1}>
        {text}
      </Text>
    ) : (
      text
    ),
  }
  const tile = toggle ? (
    <ToggleCard {...card} pressed={selected} onPressedChange={option.onPress} />
  ) : (
    <RadioCard {...card} value={id} />
  )
  if (unavailable === undefined) return tile
  // Fingers rest on nothing, so the reason stands under the tile.
  if (touch)
    return (
      <View style={styles.explained}>
        {tile}
        <Text type="metadata">{unavailable}</Text>
      </View>
    )
  return (
    <Tooltip content={unavailable} fill wrap>
      {tile}
    </Tooltip>
  )
}

/** An icon inside one of `vega-native`'s own controls takes that control's colour and glyph size. */
function Glyph({ children }: { children: ReactNode }) {
  const foreground = useForeground()
  return (
    <IconContext
      value={{ color: foreground?.color, size: foreground?.iconSize }}
    >
      {children}
    </IconContext>
  )
}

const styles = StyleSheet.create({
  rows: { gap: recipe.gap },
  row: { flexDirection: "row", gap: recipe.gap },
  wraps: { flexDirection: "row", flexWrap: "wrap", gap: recipe.wrapGap },
  grows: { flexBasis: recipe.minWidth, flexGrow: 1 },
  cell: { flex: 1, minWidth: 0 },
  explained: { flex: 1, gap: recipe.gap },
  touch: { minHeight: recipe.touchHeight },
  words: { fontSize: recipe.fontSize, lineHeight: recipe.lineHeight },
})
