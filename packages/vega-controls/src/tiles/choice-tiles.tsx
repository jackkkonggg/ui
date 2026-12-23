"use client"

import { RadioCard, ToggleCard } from "@jackkkonggg/vega-web/radio-card"
import { RadioGroup } from "@jackkkonggg/vega-web/radio-group"
import { css, html } from "react-strict-dom"

import { IconContext } from "../icon-context"
import { roles } from "../text"
import { Tooltip } from "../tooltip/tooltip"
import { sizes } from "../values.css"
import { resolveStyles } from "../web-classes"
import { tilesGrid } from "./choice-tiles-grid"
import type { ChoiceTilesProps } from "./choice-tiles.types"

export type * from "./choice-tiles.types"

/** Web: the registry's cards as a set of choices, one or several of them on. */
export function ChoiceTiles({
  label,
  columns,
  toggles,
  options,
}: ChoiceTilesProps) {
  const fit = columns === "fit"
  const layout = fit ? "fit" : "fill"
  const cards = options.map((option) => {
    const { className } = resolveStyles([
      option.measure && roles.metadata,
      styles.words,
      !fit && styles.narrow,
    ])
    const props = {
      "aria-label": option.label,
      "data-testid": option.testId,
      "aria-disabled": option.unavailable !== undefined || undefined,
      disabled: option.disabled,
      className,
      children: option.startIcon ? (
        <html.span style={styles.line}>
          <IconContext value={{ color: "currentColor" }}>
            {option.startIcon}
          </IconContext>
          {option.text}
        </html.span>
      ) : (
        option.text
      ),
    }
    const activate =
      option.unavailable === undefined ? option.onPress : undefined
    const card = toggles ? (
      <ToggleCard
        key={option.id}
        layout={layout}
        {...props}
        pressed={option.selected}
        onPressedChange={activate}
      />
    ) : (
      <RadioCard
        key={option.id}
        layout={layout}
        {...props}
        value={option.id}
        onClick={option.selected ? activate : undefined}
      />
    )
    return option.unavailable === undefined ? (
      card
    ) : (
      <Tooltip key={option.id} content={option.unavailable} fill wrap>
        {card}
      </Tooltip>
    )
  })
  const grid = resolveStyles(tilesGrid(columns))
  if (toggles)
    return (
      <div role="group" aria-label={label} {...grid}>
        {cards}
      </div>
    )
  return (
    <RadioGroup
      aria-label={label}
      {...grid}
      value={options.find((option) => option.selected)?.id ?? null}
      onValueChange={(next, details) => {
        const option = options.find((entry) => entry.id === next)
        if (!option || option.unavailable !== undefined || option.disabled)
          return details.cancel()
        option.onPress()
      }}
    >
      {cards}
    </RadioGroup>
  )
}

const styles = css.create({
  words: { fontSize: sizes.tilesFontSize, lineHeight: sizes.tilesLineHeight },
  narrow: {
    paddingInlineStart: sizes.tilesPaddingX,
    paddingInlineEnd: sizes.tilesPaddingX,
  },
  line: {
    display: "inline-flex",
    alignItems: "center",
    gap: sizes.tilesIconGap,
    whiteSpace: "nowrap",
  },
})
