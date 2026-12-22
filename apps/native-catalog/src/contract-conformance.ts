import type * as Native from "@jackkkonggg/vega-native"
import type {
  ComponentContracts,
  Expect,
  Meets,
} from "@jackkkonggg/vega-ui/conformance"
import type { SliderProps } from "@jackkkonggg/vega-ui/slider"

/** Native has no NavigationMenu (decision 41 in `docs/vega-direction.md`). */
type NativeContracts = {
  [
    Name in keyof ComponentContracts as Name extends `NavigationMenu${string}`
      ? never
      : Name
  ]: ComponentContracts[Name]
}

/** The native components accept their contracts, so dropping or retyping a contract prop fails `pnpm typecheck`. */
export type NativeMeetsContracts = [
  Expect<Meets<typeof Native, Omit<NativeContracts, "Slider">>>,
  // One value or one per thumb: each choice is checked as a caller makes it.
  Expect<
    Meets<
      { Slider: typeof Native.Slider<number> },
      { Slider: SliderProps<number> }
    >
  >,
  Expect<
    Meets<
      { Slider: typeof Native.Slider<number[]> },
      { Slider: SliderProps<number[]> }
    >
  >,
]
