import type { RovingBehaviour } from "../roving/roving-cases"

/**
 * Radio group keyboard behaviour, measured on the web host: all four arrows move through the enabled radios whatever
 * the layout, wrapping at the ends, and selection follows focus. Disabled radios are skipped. Home and End do
 * nothing.
 */
export const radioGroupBehaviour: RovingBehaviour = {
  options: (_orientation, direction) => ({
    axis: "both",
    direction,
    disabledFocusable: false,
    homeEnd: false,
  }),
  selectionFollowsFocus: true,
}
