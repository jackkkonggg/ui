import type { RovingBehaviour } from "../roving/roving-model"

/**
 * Tabs keyboard behaviour, measured on the web host: arrows on the list's axis and Home/End move focus across every
 * tab, disabled ones included, wrapping at the ends. Selection follows focus onto enabled tabs.
 */
export const tabsBehaviour: RovingBehaviour = {
  options: (orientation = "horizontal", direction) => ({
    axis: orientation,
    direction,
    disabledFocusable: true,
    homeEnd: true,
  }),
  selectionFollowsFocus: true,
}
