import type { KeyboardEvent } from "react"

import { carouselKeys } from "./carousel-model.js"

const keys: readonly string[] = carouselKeys()

export function isPagingKey(event: KeyboardEvent) {
  return (
    !event.defaultPrevented &&
    !event.nativeEvent.isComposing &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey &&
    keys.includes(event.key)
  )
}
