/**
 * Whether an overlay with a trigger floats beside it. This is presentation only; whether it blocks the page is its
 * `modal` behaviour, which every platform shares. A phone presents anchored overlays as sheets from the bottom edge
 * unless the overlay must stay beside its trigger, like a hover card or a submenu.
 */
export function presentsAnchored(staysAnchored: boolean) {
  return staysAnchored
}
