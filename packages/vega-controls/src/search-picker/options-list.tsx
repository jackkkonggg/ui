import type { ReactNode } from "react"
import { css, html } from "react-strict-dom"

import { sizes } from "../values.css"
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

/** Web: the options in a box that scrolls. */
export function OptionsList<Value extends string>({
  label,
  options,
  render,
  empty,
}: OptionsListProps<Value>) {
  return (
    <html.div role="listbox" aria-label={label} style={styles.list}>
      {options.length === 0 ? empty : options.map(render)}
    </html.div>
  )
}

const styles = css.create({
  list: {
    display: "flex",
    flexDirection: "column",
    maxHeight: sizes.searchPickerListHeight,
    overflowY: "auto",
    overscrollBehavior: "contain",
    paddingTop: sizes.searchPickerListTop,
    paddingBottom: sizes.searchPickerListBottom,
  },
})
