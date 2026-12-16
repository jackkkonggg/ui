/**
 * What a key does to a focused disclosure trigger: an accordion or collapsible header. Measured from web ui-sdk, whose
 * triggers are plain buttons: Enter and Space press them and no other key does anything, so the arrows don't move
 * between accordion headers. A disabled trigger keeps focus (it is `aria-disabled`, not `disabled`) but a press does
 * nothing.
 */

export const disclosureKeys = ["Enter", " "] as const

export function disclosureActivates(key: string): boolean {
  return (disclosureKeys as readonly string[]).includes(key)
}
