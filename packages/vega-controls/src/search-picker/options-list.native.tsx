import type { ReactNode } from "react"
import { FlatList, ScrollView, StyleSheet } from "react-native"

import { searchPicker as recipe } from "../recipes"
import type { SearchOption } from "./search-picker-model"

export type OptionsListProps<Value extends string> = {
  label: string
  options: readonly SearchOption<Value>[]
  /** The list fills the sheet it is in. */
  fill: boolean
  render: (option: SearchOption<Value>) => ReactNode
  /** In place of the options when there are none. */
  empty: ReactNode
}

/** React Native: a sheet's long list draws the rows in view; a choice takes the first tap even while typing. */
export function OptionsList<Value extends string>({
  options,
  fill,
  render,
  empty,
}: OptionsListProps<Value>) {
  if (fill)
    return (
      <FlatList
        data={options}
        keyExtractor={(option) => option.value}
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => <>{render(item)}</>}
        ListEmptyComponent={<>{empty}</>}
      />
    )
  return (
    <ScrollView style={styles.box} contentContainerStyle={styles.content}>
      {options.length === 0 ? empty : options.map(render)}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  box: { flexGrow: 0, maxHeight: recipe.listHeight },
  content: { paddingTop: recipe.listTop, paddingBottom: recipe.listBottom },
})
