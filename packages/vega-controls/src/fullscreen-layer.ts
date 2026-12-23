/** The element shown full screen, which must contain an overlay or the browser hides it. */
export function fullscreenLayer() {
  if (typeof document === "undefined") return undefined
  return (document.fullscreenElement as HTMLElement | null) ?? undefined
}
