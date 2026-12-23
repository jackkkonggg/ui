import { css, html } from "react-strict-dom"

import { Facts } from "../fitted"
import { tooltip as recipe } from "../recipes"
import { roles } from "../text"
import { colors, sizes } from "../values.css"

/** A note made of facts: a day's date, then its counts. */
export function TooltipFacts({ items }: { items: readonly string[] }) {
  return (
    <Facts
      fontSize={recipe.fontSize}
      ruleColor={colors.background}
      items={items.map((item, index) => (
        <html.span
          key={item}
          style={[index === 0 ? roles.labelStrong : roles.bodySm, styles.fact]}
        >
          {item}
        </html.span>
      ))}
    />
  )
}

const styles = css.create({
  fact: {
    color: colors.background,
    fontSize: sizes.tooltipFontSize,
    lineHeight: sizes.tooltipLineHeight,
  },
})
