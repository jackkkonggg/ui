import type { RovingBehaviour } from "../roving/roving-model"

/**
 * Toggle group keyboard behaviour, measured on the web host: arrows on the group's axis and Home/End move focus
 * across every item, disabled ones included, wrapping at the ends. Moving focus never toggles; Space and Enter do.
 */
export const toggleGroupBehaviour: RovingBehaviour = {
  options: (orientation = "horizontal", direction) => ({
    axis: orientation,
    direction,
    disabledFocusable: true,
    homeEnd: true,
  }),
  selectionFollowsFocus: false,
}
