/**
 * Where a list, menu or sheet is drawn: in the nearest `data-menu-layer` element around `from` (a panel over a player
 * names one), else in the element shown full screen, else (null) in the page's body.
 */
export function overlayLayer(from: HTMLElement | null): HTMLElement | null {
  return (
    from?.closest<HTMLElement>("[data-menu-layer]") ??
    (document.fullscreenElement as HTMLElement | null)
  )
}
