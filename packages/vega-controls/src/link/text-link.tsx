"use client"

import { useState } from "react"
import { css, html } from "react-strict-dom"

import { FocusRing } from "../focus-ring"
import { useControlsHost } from "../host"
import { IconContext } from "../icon-context"
import { motion } from "../motion.css"
import { PressTarget } from "../press-target"
import { textLink as recipe } from "../recipes"
import { roles } from "../text"
import { colors, sizes } from "../values.css"

/**
 * The one text link: small words beside a heading that go on to more ("See all", "Read more") or put something back ("Reset"),
 * muted until the pointer is on them.
 */
export function TextLink({
  href,
  external,
  arrow = false,
  among,
  expanded,
  onPress,
  testId,
  children,
}: {
  href?: string
  external?: boolean
  /** An arrow after the words, which leans on as the pointer comes: it goes to another page. */
  arrow?: boolean
  /** Among plain words, in their size and underlined: nothing else there says that these open something. */
  among?: "caption" | "bodySm"
  /** Whether what it opens in place is open. */
  expanded?: boolean
  onPress?: () => void
  testId?: string
  children: string
}) {
  const { icons } = useControlsHost()
  const [hovered, setHovered] = useState(false)
  return (
    <PressTarget
      href={href}
      external={external}
      expanded={expanded}
      onPress={onPress}
      testId={testId}
      onHover={setHovered}
      style={[styles.link, hovered && styles.lit]}
    >
      {({ focused }) => (
        <>
          <html.span
            style={[
              roles[among ?? "label"],
              among === undefined ? styles.words : styles.underlined,
            ]}
          >
            {children}
          </html.span>
          {arrow && (
            <html.div style={[styles.arrow, hovered && styles.arrowOn]}>
              <IconContext
                value={{
                  size: recipe.arrow,
                  color: hovered ? colors.foreground : colors.mutedForeground,
                }}
              >
                {icons.onward}
              </IconContext>
            </html.div>
          )}
          <FocusRing visible={focused} />
        </>
      )}
    </PressTarget>
  )
}

const styles = css.create({
  link: {
    position: "relative",
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: sizes.textLinkGap,
    flexShrink: 0,
    whiteSpace: "nowrap",
    padding: 0,
    borderWidth: 0,
    backgroundColor: "transparent",
    color: colors.mutedForeground,
    cursor: "pointer",
    transitionProperty: "color",
    transitionDuration: motion.snapDuration,
    transitionTimingFunction: motion.easeOut,
  },
  arrow: {
    display: "flex",
    transform: "translateX(0px)",
    transitionProperty: "transform",
    transitionDuration: motion.snapDuration,
    transitionTimingFunction: motion.easeOut,
  },
  arrowOn: { transform: `translateX(${sizes.textLinkArrowTravel})` },
  words: { lineHeight: sizes.tabsFontLineHeight },
  lit: { color: colors.foreground },
  underlined: { textDecorationLine: "underline" },
})
