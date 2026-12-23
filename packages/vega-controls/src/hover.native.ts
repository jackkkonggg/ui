/**
 * React Native macOS: hover comes from the mouse alone, through mouse enter and leave (the react-strict-dom patch
 * forwards them to a `Pressable`'s `onHoverIn` and `onHoverOut`). Plain views receive no pointer events there.
 */
export function hoverHandlers(
  onHover: (hovered: boolean) => void,
  onIntent?: () => void
) {
  return {
    onMouseEnter: () => {
      onHover(true)
      onIntent?.()
    },
    onMouseLeave: () => onHover(false),
  }
}
