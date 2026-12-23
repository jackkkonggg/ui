import { useState, type ReactNode } from "react"
import {
  ChoiceCard,
  Text,
  useForeground,
  useRadioKeys,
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
  toggles = false,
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
  const { keys, radio } = useRadioKeys(
    options.map((option) => ({ value: option.id, disabled: isOff(option) })),
    options.find((option) => option.selected)?.id,
    (id) => options.find((option) => option.id === id)?.onPress()
  )
  const cards = options.map((option) => (
    <Tile
      key={option.id}
      option={option}
      radio={toggles ? undefined : radio(option.id)}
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
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={styles.rows}
      {...keys}
    >
      {measured}
    </View>
  )
}

const isOff = ({ disabled, unavailable }: ChoiceTile) =>
  disabled === true || unavailable !== undefined

function Tile({
  option,
  radio,
  fit,
  touch,
}: {
  option: ChoiceTile
  /** Its part in the set's arrow keys; none for a choice that is on or off by itself. */
  radio: ReturnType<ReturnType<typeof useRadioKeys>["radio"]> | undefined
  fit: boolean
  touch: boolean
}) {
  const { text, label, unavailable } = option
  const tile = (
    <ChoiceCard
      {...radio}
      radio={radio !== undefined}
      fit={fit}
      style={touch ? styles.touch : undefined}
      labelStyle={styles.words}
      aria-label={label ?? text}
      testID={option.testId}
      disabled={isOff(option)}
      selected={option.selected}
      onPress={option.onPress}
    >
      {option.startIcon && <Glyph>{option.startIcon}</Glyph>}
      {option.measure && !option.startIcon ? (
        <Text type="metadata" numberOfLines={1}>
          {text}
        </Text>
      ) : (
        text
      )}
    </ChoiceCard>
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

/** An icon inside one of `vega-native`'s own controls takes that control's colour. */
function Glyph({ children }: { children: ReactNode }) {
  const color = useForeground()
  return <IconContext value={{ color }}>{children}</IconContext>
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
