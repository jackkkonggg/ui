/** Keyboard cases for Resizable, measured on the web registry component. Sizes are percent. */
import type { ResizablePanelProps } from "./resizable.types"

export type ResizableKeyCase = Readonly<{
  name: string
  props: Readonly<{
    orientation?: "horizontal" | "vertical"
    step?: number
    largeStep?: number
    disabled?: boolean
  }>
  panels: readonly Readonly<Omit<ResizablePanelProps, "children">>[]
  direction?: "ltr" | "rtl"
  /** The handle with focus, counting from 0. */
  handle?: number
  /** Each key goes down and comes up on the focused handle. */
  keys: readonly Readonly<{ key: string; shift?: boolean }>[]
  /** Every `onLayoutChange` call, in order. */
  changes: readonly (readonly number[])[]
  /** Every `onLayoutCommit` call, in order: one per key that changed the layout. */
  commits: readonly (readonly number[])[]
}>

const k = (...keys: string[]) => keys.map((key) => ({ key }))

export const resizableKeyCases: readonly ResizableKeyCase[] = [
  {
    name: "Arrows move a step, Shift a large step, Home and End to the first panel's limits",
    props: {},
    panels: [
      { defaultSize: 50, minSize: 20, maxSize: 70 },
      { defaultSize: 50 },
    ],
    keys: [
      { key: "ArrowRight" },
      { key: "ArrowRight", shift: true },
      { key: "Home" },
      { key: "End" },
      { key: "ArrowLeft" },
    ],
    changes: [
      [51, 49],
      [61, 39],
      [20, 80],
      [70, 30],
      [69, 31],
    ],
    commits: [
      [51, 49],
      [61, 39],
      [20, 80],
      [70, 30],
      [69, 31],
    ],
  },
  {
    name: "Panels without a size share the group equally",
    props: {},
    panels: [{}, {}],
    keys: k("ArrowRight"),
    changes: [[51, 49]],
    commits: [[51, 49]],
  },
  {
    name: "Steps are configurable and stop at the ends",
    props: { step: 5, largeStep: 25 },
    panels: [{ defaultSize: 50 }, { defaultSize: 50 }],
    keys: [
      { key: "ArrowRight" },
      { key: "ArrowRight", shift: true },
      { key: "ArrowRight", shift: true },
      { key: "Home" },
      { key: "ArrowLeft" },
    ],
    changes: [
      [55, 45],
      [80, 20],
      [100, 0],
      [0, 100],
    ],
    commits: [
      [55, 45],
      [80, 20],
      [100, 0],
      [0, 100],
    ],
  },
  {
    name: "A horizontal group ignores ArrowUp, and right-to-left swaps Left and Right",
    props: {},
    panels: [{ defaultSize: 50 }, { defaultSize: 50 }],
    direction: "rtl",
    keys: k("ArrowRight", "ArrowLeft", "ArrowUp"),
    changes: [
      [49, 51],
      [50, 50],
    ],
    commits: [
      [49, 51],
      [50, 50],
    ],
  },
  {
    name: "A vertical group moves on ArrowDown and ArrowUp only",
    props: { orientation: "vertical" },
    panels: [{ defaultSize: 50 }, { defaultSize: 50 }],
    keys: k("ArrowDown", "ArrowUp", "ArrowRight"),
    changes: [
      [51, 49],
      [50, 50],
    ],
    commits: [
      [51, 49],
      [50, 50],
    ],
  },
  {
    name: "Enter collapses the collapsible panel, and again puts its size back",
    props: {},
    panels: [
      { defaultSize: 50 },
      { defaultSize: 50, collapsible: true, minSize: 20 },
    ],
    keys: k("Enter", "Enter", "ArrowLeft", "End"),
    changes: [
      [100, 0],
      [50, 50],
      [49, 51],
      [100, 0],
    ],
    commits: [
      [100, 0],
      [50, 50],
      [49, 51],
      [100, 0],
    ],
  },
  {
    name: "A collapsed panel grows straight to its minimum and stays put at its lowest",
    props: {},
    panels: [
      { defaultSize: 30, collapsible: true, minSize: 20, collapsedSize: 5 },
      { defaultSize: 70 },
    ],
    keys: k("Enter", "ArrowRight", "Enter", "ArrowLeft"),
    changes: [
      [5, 95],
      [20, 80],
      [5, 95],
    ],
    commits: [
      [5, 95],
      [20, 80],
      [5, 95],
    ],
  },
  {
    name: "Enter does nothing when the other panel can't take the room",
    props: {},
    panels: [
      { defaultSize: 50, maxSize: 70 },
      { defaultSize: 50, collapsible: true, minSize: 20 },
    ],
    keys: k("Enter"),
    changes: [],
    commits: [],
  },
  {
    name: "Growing a panel takes room from the nearest panel first",
    props: {},
    panels: [
      { defaultSize: 40 },
      { defaultSize: 30, minSize: 25 },
      { defaultSize: 30 },
    ],
    keys: [{ key: "ArrowRight", shift: true }],
    changes: [[50, 25, 25]],
    commits: [[50, 25, 25]],
  },
  {
    name: "The second handle moves the panels beside it",
    props: {},
    panels: [{ defaultSize: 40 }, { defaultSize: 30 }, { defaultSize: 30 }],
    handle: 1,
    keys: k("ArrowLeft", "Home"),
    changes: [
      [40, 29, 31],
      [40, 0, 60],
    ],
    commits: [
      [40, 29, 31],
      [40, 0, 60],
    ],
  },
  {
    name: "A disabled group takes no keys",
    props: { disabled: true },
    panels: [{ defaultSize: 50 }, { defaultSize: 50 }],
    keys: k("ArrowRight"),
    changes: [],
    commits: [],
  },
]
