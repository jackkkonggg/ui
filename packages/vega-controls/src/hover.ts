const signaled = new WeakSet<object>()

/**
 * Web: the handlers that report hover for a mouse only. A touch or pen fires pointer enter on every tap and the
 * compatibility mouse events after it, which would leave the tapped control lit until something else is tapped; the
 * site gates hover the same way (`hover-fine:`). React Native has its own twin (hover.native.ts).
 */
export function hoverHandlers(
  onHover: (hovered: boolean) => void,
  onIntent?: () => void
) {
  return {
    onPointerEnter: (event: { pointerType?: string }) => {
      if (event.pointerType === "mouse") onHover(true)
    },
    // Scrolling can move a row under a still pointer. Only non-touch motion signals intent.
    ...(onIntent && {
      onPointerMove: (event: {
        pointerType: string
        currentTarget: object
      }) => {
        if (event.pointerType === "touch" || signaled.has(event.currentTarget))
          return
        signaled.add(event.currentTarget)
        onIntent()
      },
    }),
    onPointerLeave: (event?: { currentTarget: object }) => {
      if (onIntent && event) signaled.delete(event.currentTarget)
      onHover(false)
    },
  }
}
