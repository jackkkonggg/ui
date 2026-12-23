import { css } from "react-strict-dom"

import { popupPoses, sizes } from "../values.css"

/** Web: Base UI and the SDK mark their popups alike as they enter and leave, with the side each landed on. */
const LEAVING = ":is([data-ending-style],[data-closed])"
const HIDDEN = ":is([data-starting-style],[data-ending-style],[data-closed])"
const BELOW =
  ":is([data-side=bottom]):is([data-starting-style],[data-ending-style],[data-closed])"
const ABOVE =
  ":is([data-side=top]):is([data-starting-style],[data-ending-style],[data-closed])"
const AFTER =
  ":is([data-side=right],[data-side=inline-end]):is([data-starting-style],[data-ending-style],[data-closed])"
const BEFORE =
  ":is([data-side=left],[data-side=inline-start]):is([data-starting-style],[data-ending-style],[data-closed])"

/** Web: the popup's pose (`popupPose`), read from those marks. */
export const popupMarks = css.create({
  pose: {
    opacity: { default: 1, [HIDDEN]: 0 },
    transform: {
      default: "none",
      [BELOW]: popupPoses.bottom,
      [ABOVE]: popupPoses.top,
      [AFTER]: popupPoses.end,
      [BEFORE]: popupPoses.start,
    },
    transitionDuration: {
      default: sizes.popupEnterDuration,
      [LEAVING]: sizes.popupExitDuration,
    },
    transformOrigin: "var(--transform-origin)",
  },
})
