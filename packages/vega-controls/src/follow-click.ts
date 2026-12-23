/** A click as an anchor reports it. */
type LinkClick = {
  button?: number
  metaKey?: boolean
  ctrlKey?: boolean
  shiftKey?: boolean
  altKey?: boolean
  preventDefault?: () => void
}

/**
 * A plain left click on an anchor runs `before`, then goes through `go` in place of the browser when the app has a
 * router. A modified or other click is the browser's.
 */
export function followPlainClick(
  event: LinkClick,
  navigate: ((href: string) => void) | undefined,
  before: (() => void) | undefined,
  go: (navigate: (href: string) => void) => void
) {
  if (
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return
  before?.()
  if (navigate === undefined) return
  event.preventDefault?.()
  go(navigate)
}
