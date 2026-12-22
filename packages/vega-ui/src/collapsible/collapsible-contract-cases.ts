export type CollapsibleKeyCase = Readonly<{
  name: string
  open: boolean
  disabled?: boolean
  keys: readonly string[]
  /** Open state after the keys. */
  expected: boolean
  /** Every `onOpenChange` call, in order. */
  changes: readonly boolean[]
}>

/**
 * Keyboard cases for Collapsible, measured on the web registry component. Each key is pressed on the focused trigger.
 */
export const collapsibleKeyCases: readonly CollapsibleKeyCase[] = [
  {
    name: "Enter opens a closed panel",
    open: false,
    keys: ["Enter"],
    expected: true,
    changes: [true],
  },
  {
    name: "Space closes an open panel",
    open: true,
    keys: [" "],
    expected: false,
    changes: [false],
  },
  {
    name: "Enter then Space opens and closes",
    open: false,
    keys: ["Enter", " "],
    expected: false,
    changes: [true, false],
  },
  {
    name: "Arrows do nothing",
    open: false,
    keys: ["ArrowDown", "ArrowRight"],
    expected: false,
    changes: [],
  },
  {
    name: "A disabled trigger keeps focus but ignores Enter and Space",
    open: false,
    disabled: true,
    keys: ["Enter", " "],
    expected: false,
    changes: [],
  },
]
