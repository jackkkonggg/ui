export type SearchOption<Value extends string = string> = Readonly<{
  value: Value
  label: string
  /** The same thing in other words: a language's own name for itself. */
  description?: string
  /** Its code, at the row's end. */
  meta?: string
}>

/** The options whose name, description, code or value holds what was typed. */
export function matchingOptions<Value extends string>(
  options: readonly SearchOption<Value>[],
  query: string
) {
  const needle = query.trim().toLowerCase()
  if (!needle) return options
  return options.filter(({ label, description, meta, value }) =>
    [label, description, meta, value].some((text) =>
      text?.toLowerCase().includes(needle)
    )
  )
}
