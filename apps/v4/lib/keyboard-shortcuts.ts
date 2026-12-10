export const shortcutInputSelector =
  'input, textarea, select, [role="combobox"], [role="listbox"]'

export function isShortcutInput(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || Boolean(target.closest(shortcutInputSelector)))
  )
}
