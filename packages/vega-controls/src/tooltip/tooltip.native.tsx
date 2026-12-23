import { useRef, useState, type RefObject } from "react"
import { StyleSheet, useWindowDimensions, View } from "react-native"
import { css, html } from "react-strict-dom"

import { useControlsHost } from "../host.native"
import { createTimer, measureInLayer } from "../measure.native"
import type { OverlaySide } from "../overlay.types"
import { clamp, placeAnchored, type Size } from "../placement"
import { tooltip as tip } from "../recipes"
import { sizes, text } from "../values.css"
import { TooltipFace } from "./tooltip-face"
import { TooltipFacts } from "./tooltip-facts"
import type { TooltipProps } from "./tooltip.types"

export type { TooltipProps }

/** How soon after a tooltip closes the pointer reaching another control still counts as a sweep. */
const SWEEP_MS = tip.sweepDelay * 1000

/** The tooltip on show, so one swept to can close it, and when the last one closed. */
const sweep: { close: (() => void) | null; closedAt: number } = {
  close: null,
  closedAt: Number.NEGATIVE_INFINITY,
}

/**
 * React Native: places the tooltip in the window's overlay layer, centred on the control and flipped to stay in the
 * window. It shows once the pointer has rested on the control and goes when the pointer does. Moving from one
 * tooltip's control straight to another's (or within `SWEEP_MS` of one closing) shows the next at once, with no fade.
 * It never takes the pointer or focus.
 */
export function Tooltip({
  content,
  facts,
  side = "top",
  fill = false,
  shrink = false,
  wrap = false,
  children,
}: TooltipProps) {
  const { InputArea, OverlayPortal, useOverlay } = useControlsHost()
  const { log } = useOverlay()
  const [shown, setShown] = useState<{ instant: boolean } | null>(null)
  const [timer] = useState(() => createTimer())
  const hide = () => setShown(null)
  const show = (instant: boolean) => {
    log(`tooltip ${content} show`)
    sweep.close?.()
    sweep.close = hide
    setShown({ instant })
  }
  const anchor = useRef<View>(null)
  return (
    <InputArea
      ref={anchor}
      collapsable={false}
      style={fill ? styles.fill : shrink ? styles.shrink : styles.slot}
      onEnter={() => {
        // An empty note shows nothing: a control that needs one only sometimes (a breadcrumb cut short).
        if (content === "") return
        if (sweep.close !== null || Date.now() - sweep.closedAt < SWEEP_MS)
          show(true)
        else timer.schedule(tip.openDelay * 1000, () => show(false))
      }}
      onLeave={() => {
        timer.cancel()
        if (shown !== null) {
          sweep.close = null
          sweep.closedAt = Date.now()
        }
        hide()
      }}
    >
      {children}
      {shown !== null && (
        <OverlayPortal>
          <TooltipLayer
            content={content}
            facts={facts}
            wrap={wrap}
            side={side}
            anchor={anchor}
            instant={shown.instant}
            onNavigation={() => {
              log(`tooltip ${content} close navigation`)
              sweep.close = null
              hide()
            }}
          />
        </OverlayPortal>
      )}
    </InputArea>
  )
}

function TooltipLayer({
  content,
  facts,
  wrap,
  side,
  anchor,
  instant,
  onNavigation,
}: {
  content: string
  facts?: readonly string[]
  wrap: boolean
  side: OverlaySide
  anchor: RefObject<View | null>
  instant: boolean
  onNavigation: () => void
}) {
  const { useOverlay, useCloseOnNavigation } = useControlsHost()
  const { frame } = useOverlay()
  // As wide as its text, up to the window less its margins; a note asked to wrap does so at the recipe's width.
  const { width: windowWidth } = useWindowDimensions()
  const room = windowWidth - 2 * tip.edgeMargin
  const closeOnNavigation = useCloseOnNavigation(onNavigation)
  const [place, setPlace] = useState<{
    left: number
    top: number
    width: number
    arrow: number
    below: boolean
  } | null>(null)

  async function placeTip(size: Size) {
    const measured = await measureInLayer(anchor.current, frame.current)
    if (measured === null) return
    const placed = placeAnchored({
      anchor: measured.anchor,
      panel: size,
      bounds: measured.bounds,
      side,
      align: "center",
      gap: tip.offset,
      margin: tip.edgeMargin,
    })
    // Under its control's centre, wherever the window's edge pushed the tip, and clear of the tip's corners.
    const clear = tip.arrowSize
    const centre = measured.anchor.x + measured.anchor.width / 2 - placed.left
    setPlace({
      left: placed.left,
      top: placed.top,
      width: size.width,
      arrow: clamp(centre, clear, size.width - clear),
      below: placed.side === "bottom",
    })
  }

  return (
    // `tooltip-<its words>`: a script reads which note shows, and when.
    <View
      ref={closeOnNavigation}
      testID={`tooltip-${slug(content)}`}
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    >
      <View
        // Measured hidden at its natural width, then drawn anew in its place at that width, so the window's edge does
        // not wrap it and its fade starts where it stands.
        key={place === null ? "measuring" : "placed"}
        style={[
          styles.tip,
          { maxWidth: wrap ? Math.min(tip.maxWidth, room) : room },
          place === null
            ? styles.measuring
            : { left: place.left, top: place.top, width: place.width },
        ]}
        onLayout={(event) => {
          const { width, height } = event.nativeEvent.layout
          if (place === null) void placeTip({ width, height })
        }}
      >
        <TooltipFace
          style={face.words}
          arrowStyle={[
            face.at(place?.arrow ?? 0),
            place?.below ? face.arrowAbove : face.arrowBelow,
          ]}
          instant={instant}
        >
          {/* A bare string draws nothing inside a native box. */}
          {facts ? (
            <TooltipFacts items={facts} />
          ) : (
            <html.span style={face.note}>{content}</html.span>
          )}
        </TooltipFace>
      </View>
    </View>
  )
}

const face = css.create({
  note: { flexShrink: 1 },
  words: { fontFamily: text.bodySmNativeFamily },
  at: (left: number) => ({ left }),
  arrowAbove: { top: `-${sizes.tooltipArrowOut}` },
  arrowBelow: { bottom: `-${sizes.tooltipArrowOut}` },
})

const styles = StyleSheet.create({
  slot: { alignSelf: "flex-start" },
  shrink: { alignSelf: "flex-start", flexShrink: 1, minWidth: 0 },
  fill: { alignSelf: "stretch", flexGrow: 1 },
  tip: { position: "absolute" },
  measuring: { left: 0, top: 0, opacity: 0 },
})

/** A note's words as one plain id word: lower case, runs of anything else a single dash. */
const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
