import type { ReactNode, Ref } from "react"
import { css, html } from "react-strict-dom"

import { Button } from "../button/button"
import { useControlsHost } from "../host"
import { layers } from "../layers"
import { motion } from "../motion.css"
import { breaks, roles } from "../text"
import { colors, media, sizes, tints } from "../values.css"
import type { DialogAction } from "./dialog.types"

/**
 * The dialog as it looks and moves, every value from the tokens' `dialog` recipe. Each host puts these on the elements it has
 * to own (the one that holds focus, the one that covers the window) and adds only where they sit.
 */
export const dialogFace = css.create({
  scrim: { backgroundColor: tints.dialogScrim },
  scrimMotion: {
    transitionProperty: "opacity",
    transitionTimingFunction: "linear",
  },
  scrimShown: {
    opacity: { default: 1, "@starting-style": 0 },
    transitionDuration: sizes.dialogFadeDuration,
  },
  /** The edge is a ring outside the box, so it takes no room from the content. */
  panel: {
    backgroundColor: colors.popover,
    boxShadow: `0 0 0 1px ${colors.border}`,
  },
  panelMotion: {
    transitionProperty: "opacity, scale",
    transitionTimingFunction: `linear, ${motion.easeOut}`,
  },
  panelShown: {
    opacity: { default: 1, "@starting-style": 0 },
    scale: { default: "none", "@starting-style": sizes.dialogCloseScale },
    transitionDuration: `${sizes.dialogFadeDuration}, ${sizes.dialogScaleDuration}`,
  },
  scrimHidden: { opacity: 0, transitionDuration: sizes.dialogExitDuration },
  panelHidden: {
    opacity: 0,
    scale: sizes.dialogCloseScale,
    transitionDuration: sizes.dialogExitDuration,
  },
  /** A change a key press made shows at once. */
  instant: { transitionDuration: "0s" },
  body: {
    gap: sizes.dialogGap,
    padding: sizes.dialogPadding,
    color: colors.popoverForeground,
  },
})

type HeadingPart<Element> = {
  id?: string
  ref?: Ref<Element>
  children?: ReactNode
}

/** The dialog's heading. A browser names the dialog by it, through `id`. */
export function DialogTitleFace({
  id,
  ref,
  children,
}: HeadingPart<HTMLHeadingElement>) {
  return (
    <html.h2
      id={id}
      ref={ref}
      data-slot="dialog-title"
      style={[roles.labelStrong, styles.title, breaks.wholeWords]}
    >
      {children}
    </html.h2>
  )
}

export function DialogDescriptionFace({
  id,
  ref,
  children,
}: HeadingPart<HTMLParagraphElement>) {
  return (
    <html.p
      id={id}
      ref={ref}
      data-slot="dialog-description"
      style={[roles.bodySm, styles.description, breaks.wholeWords]}
    >
      {children}
    </html.p>
  )
}

/** What a dialog holds: its heading, the caller's body, the footer's buttons and the corner close button. */
export function DialogBody({
  heading,
  actions,
  focusedAction,
  footer,
  onClose,
  children,
}: {
  /** The title and description, wrapped in whatever the host needs to tie them to the dialog. */
  heading: ReactNode
  actions?: readonly DialogAction[]
  /** A host whose panel keeps the keyboard names the action to ring, or null for none. The browser rings its own. */
  focusedAction?: number | null
  footer?: Ref<HTMLDivElement>
  /** Draws the corner close button, which calls it. */
  onClose?: () => void
  children?: ReactNode
}) {
  const { closeIcon } = useControlsHost()
  return (
    <>
      <html.div data-slot="dialog-header" style={styles.header}>
        {heading}
      </html.div>
      {children}
      {actions !== undefined && actions.length > 0 && (
        <html.div
          ref={footer}
          data-slot="dialog-footer"
          data-dialog-actions=""
          style={styles.footer}
        >
          {actions.map((action, index) => {
            const button = (
              <Button
                key={action.label}
                variant={action.variant ?? "secondary"}
                disabled={action.disabled}
                onPress={action.onPress}
              >
                {action.label}
              </Button>
            )
            return focusedAction === undefined ? (
              button
            ) : (
              <html.div key={action.label} style={styles.action}>
                {button}
                {focusedAction === index && (
                  <html.div aria-hidden style={[layers.inert, styles.ring]} />
                )}
              </html.div>
            )
          })}
        </html.div>
      )}
      {onClose !== undefined && (
        <html.div style={styles.close}>
          <Button
            variant="ghost"
            size="sm"
            icon
            label="Close"
            onPress={onClose}
          >
            {closeIcon}
          </Button>
        </html.div>
      )}
    </>
  )
}

const styles = css.create({
  header: {
    display: "flex",
    flexDirection: "column",
    gap: sizes.dialogHeaderGap,
  },
  title: {
    fontSize: sizes.dialogTitleSize,
    lineHeight: sizes.dialogTitleLineHeight,
  },
  description: {
    lineHeight: sizes.dialogTextLineHeight,
    color: colors.mutedForeground,
  },
  /** Too narrow for a row, the buttons stack with the action on top. */
  footer: {
    display: "flex",
    flexDirection: { default: "column-reverse", [media.smUp]: "row" },
    justifyContent: { default: null, [media.smUp]: "flex-end" },
    gap: sizes.dialogFooterGap,
  },
  action: { position: "relative", display: "flex", flexDirection: "column" },
  ring: {
    position: "absolute",
    top: `-${sizes.focusRingWidth}`,
    right: `-${sizes.focusRingWidth}`,
    bottom: `-${sizes.focusRingWidth}`,
    left: `-${sizes.focusRingWidth}`,
    borderWidth: sizes.focusRingWidth,
    borderStyle: "solid",
    borderColor: colors.ring,
    opacity: sizes.focusRingOpacity,
  },
  close: {
    position: "absolute",
    top: sizes.dialogCloseInset,
    right: sizes.dialogCloseInset,
  },
})
