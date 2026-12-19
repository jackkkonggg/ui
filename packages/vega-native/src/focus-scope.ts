import {
  createContext,
  use,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react"
import type { View } from "react-native"

/**
 * The focusable controls inside an overlay's content, in the order they render, so the overlay can find "the first
 * focusable element" the way web walks the DOM. Vega's own controls (Button, Action, Input) register here; anything
 * else can't be found and is skipped. Controls register from a layout effect, which React runs in tree order for
 * controls that mount together, as the content's do when it opens.
 */
export type FocusStop = {
  target: () => View | null
  /** A Close part: an alert dialog starts on its first one. */
  close: boolean
}

type FocusScopeRegistry = {
  add(stop: FocusStop): () => void
  stops(): readonly FocusStop[]
}

const FocusScopeContext = createContext<FocusScopeRegistry | null>(null)
export const FocusScopeProvider = FocusScopeContext.Provider
/** Marks the control inside as a Close part, the way web's Close parts are. */
export const ClosePart = createContext(false)

export function useFocusScope(): FocusScopeRegistry {
  const stops = useRef<FocusStop[]>([])
  return useMemo(
    () => ({
      add(stop) {
        stops.current.push(stop)
        return () => {
          stops.current = stops.current.filter((known) => known !== stop)
        }
      },
      stops: () => stops.current,
    }),
    []
  )
}

/** Registers a control with the nearest focus scope while it's mounted and enabled. Returns the ref to attach. */
export function useFocusStop<T>(
  ref: React.Ref<T> | undefined,
  disabled = false,
  autoFocus = false
) {
  const scope = use(FocusScopeContext)
  const close = use(ClosePart)
  const own = useRef<T | null>(null)
  const focusOnMount = useRef(autoFocus && !disabled)
  useLayoutEffect(() => {
    if (focusOnMount.current) {
      focusOnMount.current = false
      const target = own.current as View | null
      target?.focus()
    }
  }, [])
  useLayoutEffect(() => {
    if (!scope || disabled) return
    // Every Vega control is a host view that `focusControl` can focus, TextInput included.
    return scope.add({ target: () => own.current as View | null, close })
  }, [scope, close, disabled])
  return useCallback(
    (node: T | null) => {
      own.current = node
      if (typeof ref === "function") {
        const detach = ref(node)
        if (typeof detach === "function")
          return () => {
            own.current = null
            detach()
          }
      } else if (ref) (ref as React.RefObject<T | null>).current = node
      return undefined
    },
    [ref]
  )
}
