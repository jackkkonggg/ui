import { disclosureActivates } from "../disclosure/disclosure-model"

export type AccordionOptions = {
  multiple?: boolean
  /** Defaults to `true`, as Vega's web Accordion does. */
  collapsible?: boolean
}

/** Whether `item` is open and can't close: one open item at a time, and `collapsible` is off. */
export function accordionLocked(
  value: readonly string[],
  item: string,
  { multiple = false, collapsible = true }: AccordionOptions = {}
): boolean {
  return !multiple && !collapsible && value.includes(item)
}

/** The open values after a press on `item`'s trigger, or `undefined` when the press changes nothing. */
export function accordionToggle(
  value: readonly string[],
  item: string,
  options: AccordionOptions = {}
): string[] | undefined {
  if (accordionLocked(value, item, options)) return undefined
  if (value.includes(item)) return value.filter((open) => open !== item)
  return options.multiple ? [...value, item] : [item]
}

/**
 * The open values after `key` on `item`'s focused trigger, or `undefined` when nothing changes. Only Enter and Space
 * do anything: web has no arrow navigation between headers.
 */
export function accordionKey(
  value: readonly string[],
  item: string,
  key: string,
  {
    disabled = false,
    ...options
  }: AccordionOptions & { disabled?: boolean } = {}
): string[] | undefined {
  if (disabled || !disclosureActivates(key)) return undefined
  return accordionToggle(value, item, options)
}
