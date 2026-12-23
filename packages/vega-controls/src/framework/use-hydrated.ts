import { useSyncExternalStore } from "react"

const never = () => () => {}

/** False while the server's HTML is taken over, true from the first render after it. */
export function useHydrated() {
  return useSyncExternalStore(
    never,
    () => true,
    () => false
  )
}
