"use client"

import type { ComponentProps } from "react"
import {
  Tooltip as TooltipRoot,
  TooltipContent,
  TooltipTrigger,
} from "@ui-sdk/react/tooltip"
import { css } from "react-strict-dom"

import { tooltip as recipe } from "../recipes"
import { sizes } from "../values.css"
import { TooltipFace } from "./tooltip-face"
import { TooltipFacts } from "./tooltip-facts"
import type { TooltipProps } from "./tooltip.types"

export type { TooltipProps }

const { openDelay, offset } = recipe

/** Web: the SDK places the shared face, opens it on hover and keyboard focus, and dismisses it. */
export function Tooltip({
  content,
  facts,
  onEscape,
  side = "top",
  fill = false,
  wrap = false,
  children,
}: TooltipProps) {
  return (
    <TooltipRoot
      // An empty note shows nothing.
      disabled={content === ""}
      delay={openDelay * 1000}
      onOpenChange={(open, details) => {
        if (!open && details.reason === "escape-key") onEscape?.()
      }}
    >
      <TooltipTrigger
        render={
          <span
            style={
              fill
                ? { display: "flex", width: "100%", height: "100%" }
                : { display: "inline-flex" }
            }
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent
        data-slot="tooltip-content"
        // `motion.css` makes the fade instant for the keyboard, a sweep, an exit and reduced motion by these names.
        data-vega-motion="popup"
        data-vega-frequency="hint"
        side={side}
        sideOffset={offset}
        align="center"
        render={(popup: ComponentProps<"div">) => (
          <TooltipFace
            host={popup}
            style={[styles.tip, wrap ? styles.wrap : styles.line]}
            arrowStyle={styles.arrow}
          >
            {facts ? <TooltipFacts items={facts} /> : content}
          </TooltipFace>
        )}
      />
    </TooltipRoot>
  )
}

/** The popup marks the side it landed on, which can be the one opposite `side`. */
const BELOW = ":is([data-side=bottom] > *)"

const styles = css.create({
  tip: {
    zIndex: 50,
    transformOrigin: "var(--transform-origin)",
  },
  /** As wide as its text, wherever the control stands, up to the window less the margins the SDK keeps from it. */
  line: {
    width: "max-content",
    maxWidth: `calc(100vw - 2 * ${sizes.tooltipEdgeMargin})`,
    whiteSpace: "normal",
    overflowWrap: "anywhere",
  },
  wrap: {
    width: "fit-content",
    maxWidth: sizes.tooltipMaxWidth,
    whiteSpace: "pre-line",
    overflowWrap: "anywhere",
  },
  arrow: {
    left: "var(--arrow-offset)",
    top: { default: "auto", [BELOW]: `calc(-1 * ${sizes.tooltipArrowOut})` },
    bottom: { default: `calc(-1 * ${sizes.tooltipArrowOut})`, [BELOW]: "auto" },
  },
})
