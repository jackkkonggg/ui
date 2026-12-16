import { disclosureActivates } from "../disclosure/disclosure-model"

/** The open state a key on the focused trigger leads to, or `undefined` when the key changes nothing. */
export function collapsibleKey(
  open: boolean,
  key: string,
  { disabled = false }: { disabled?: boolean } = {}
): boolean | undefined {
  if (disabled || !disclosureActivates(key)) return undefined
  return !open
}
