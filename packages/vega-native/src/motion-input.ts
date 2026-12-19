// AppKit dispatches Enter and Space through Pressability as well as key handlers.
let keyboard = false

export function recordKey() {
  keyboard = true
}

export function recordPointer() {
  keyboard = false
}

export function recordPress({ nativeEvent }: { nativeEvent: object }) {
  keyboard = "key" in nativeEvent
  return keyboard
}

export function keyboardInput() {
  return keyboard
}
