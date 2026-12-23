import { StyleSheet, type View } from "react-native"

import { useControlsHost } from "./host.native"
import { measureInLayer } from "./measure.native"

/** What a panel in the overlay layer does as its opener's: closes once, says why in the event log, and goes with its page. */
export function useLayerClose(
  name: string,
  leaving: boolean,
  onClose: () => void
) {
  const { useOverlay, useCloseOnNavigation } = useControlsHost()
  const { log } = useOverlay()
  const close = (how: string) => {
    if (leaving) return
    log(`${name} close ${how}`)
    onClose()
  }
  return {
    close,
    /** The layer's root, over the whole window. */
    root: {
      ref: useCloseOnNavigation(() => close("navigation")),
      style: StyleSheet.absoluteFill,
    },
  }
}

/** Measures an anchor in the overlay layer, with the part of it a page's popups stay inside. */
export function useMeasureInArea() {
  const { frame, area } = useControlsHost().useOverlay()
  return (anchor: View | null) =>
    measureInLayer(anchor, frame.current, area.current ?? frame.current)
}
