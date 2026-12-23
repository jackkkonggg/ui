import { useControlsHost } from "./host.native"

/** React Native: a phone, whose app has its own layout. */
export function useCompactTouch() {
  const { useCompact, useTouch } = useControlsHost()
  const compact = useCompact()
  const touch = useTouch()
  return compact && touch
}
