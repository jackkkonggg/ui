import { css } from "react-strict-dom"

/** Web: what Base UI's drawer says of its scrim and its panel. The sheet and the drawer are both built on it. */
export type DrawerState = {
  transitionStatus?: "starting" | "ending" | "idle" | undefined
  swiping?: boolean
}

/** Before it enters, and as it leaves. */
export const away = ({ transitionStatus }: DrawerState) =>
  transitionStatus === "starting" || transitionStatus === "ending"

export const drawerParts = css.create({
  /** The scrim, and the space the panel stands in. */
  window: { position: "fixed", inset: 0, zIndex: 50 },
  overPlayer: { zIndex: 100 },
  inert: { pointerEvents: "none" },
  /** Names the panel for assistive technology alone. */
  unseen: {
    position: "absolute",
    width: 1,
    height: 1,
    margin: 0,
    overflow: "hidden",
    clipPath: "inset(50%)",
    whiteSpace: "nowrap",
  },
})
