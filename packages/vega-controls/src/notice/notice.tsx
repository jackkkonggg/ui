import type { ReactNode } from "react"
import { css, html } from "react-strict-dom"

import { Button, ButtonLink } from "../button/button"
import { useControlsHost } from "../host"
import { IconContext } from "../icon-context"
import { notice as recipe } from "../recipes"
import { breaks, clamp, oneLine, roles } from "../text"
import { colors, sizes, tints } from "../values.css"

/** News, something missing that the viewer can carry on without, or something that failed. */
export type NoticeTone = "info" | "degraded" | "unavailable"

/** What a notice offers: something it does, or an address it opens. */
export type NoticeAction = Readonly<
  { label: string } & (
    | { onPress: () => void; disabled?: boolean; href?: undefined }
    | { href: string; onPress?: () => void; disabled?: undefined }
  )
>

/** What a notice says and offers, wherever it shows: in a page, as a toast, or over the player. */
export type NoticeContent = Readonly<{
  tone: NoticeTone
  /** What it is about, over the message. A one-sentence notice has none. */
  title?: string
  message: string
  action?: NoticeAction
  /** The other answer to a notice that asks ("Keep as is"), before `action`, which then leads. */
  secondaryAction?: NoticeAction
  /** The close button's name; "Dismiss" without one. */
  dismissLabel?: string
}>

/**
 * The one notice: a tile (a sign in the tone's colour, or a poster), the words, an action and the close button. The
 * action moves under the words where they would leave it no room.
 */
export function Notice({
  tone,
  title,
  message,
  action,
  secondaryAction,
  dismissLabel = "Dismiss",
  onDismiss,
  poster,
  mark,
  floating = false,
  role,
  testId,
}: NoticeContent &
  Readonly<{
    /** Without it the notice stays until what it reports is over. */
    onDismiss?: () => void
    /** The 2:3 picture of what it is about, drawn whole in the tone's place. */
    poster?: ReactNode
    /** In place of the tone's sign: who did it, or the loader while something is on its way. */
    mark?: ReactNode
    /** Over a page, artwork or video. */
    floating?: boolean
    role?: "status" | "alert" | "timer"
    testId?: string
  }>) {
  const { icons } = useControlsHost()
  const pictured = poster !== undefined
  return (
    <html.div
      role={role ?? (tone === "info" ? "status" : "alert")}
      data-testid={testId}
      data-surface="panel"
      style={[
        styles.plate,
        floating && styles.floating,
        pictured && styles.pictured,
      ]}
    >
      <html.div style={[styles.tile, tiles[tone], pictured && styles.poster]}>
        {poster ?? mark ?? (
          <IconContext value={{ size: recipe.glyph, color: SIGNS[tone] }}>
            {icons[tone === "info" ? "news" : tone]}
          </IconContext>
        )}
      </html.div>
      <html.div style={styles.body}>
        <html.div style={styles.words}>
          {title !== undefined && (
            <html.p
              style={[roles.label, breaks.wholeWords, pictured && oneLine]}
            >
              {title}
            </html.p>
          )}
          <html.p
            style={[
              roles.note,
              breaks.wholeWords,
              title !== undefined && styles.muted,
              pictured ? clamp.two : styles.selectable,
            ]}
          >
            {message}
          </html.p>
        </html.div>
        {action !== undefined && (
          <html.div style={styles.actions}>
            {secondaryAction !== undefined && (
              <Action action={secondaryAction} variant="secondary" />
            )}
            <Action
              action={action}
              variant={secondaryAction === undefined ? "secondary" : "primary"}
            />
          </html.div>
        )}
      </html.div>
      {onDismiss !== undefined && (
        <html.div style={styles.close}>
          <Button
            variant="ghost"
            size="sm"
            icon
            label={dismissLabel}
            onPress={onDismiss}
          >
            {icons.close}
          </Button>
        </html.div>
      )}
    </html.div>
  )
}

function Action({
  action: { label, href, onPress, disabled },
  variant,
}: {
  action: NoticeAction
  variant: "primary" | "secondary"
}) {
  if (href !== undefined)
    return (
      <ButtonLink variant={variant} size="sm" href={href} onNavigate={onPress}>
        {label}
      </ButtonLink>
    )
  return (
    <Button variant={variant} size="sm" disabled={disabled} onPress={onPress}>
      {label}
    </Button>
  )
}

const SIGNS = {
  info: colors.foreground,
  degraded: colors.signalDegraded,
  unavailable: colors.signalUnavailable,
}

const styles = css.create({
  plate: {
    display: "flex",
    flexDirection: "row",
    alignItems: "stretch",
    width: "100%",
    minWidth: 0,
    backgroundColor: colors.card,
    color: colors.foreground,
  },
  floating: {
    backgroundColor: colors.popover,
    boxShadow: `0 16px 40px -8px ${tints.noticeShadow}`,
    pointerEvents: "auto",
  },
  /** Room for a title's one line, two of the message, and their padding. The action's own line adds to it. */
  pictured: { minHeight: sizes.noticePosterHeight },
  /** The poster stays whole at 2:3 beside a taller body. */
  poster: { height: sizes.noticePosterHeight, alignSelf: "flex-start" },
  tile: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: sizes.noticeTile,
    minHeight: sizes.noticeTile,
    flexShrink: 0,
    overflow: "hidden",
  },
  body: {
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    alignContent: "center",
    columnGap: sizes.noticeGap,
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
    paddingBlock: sizes.noticePaddingY,
    paddingInlineStart: sizes.noticePaddingStart,
    paddingInlineEnd: sizes.noticePaddingEnd,
  },
  /** Narrower than this, the words give the action the next line instead. */
  words: {
    display: "flex",
    flexDirection: "column",
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: sizes.noticeWordsWidth,
    minWidth: 0,
    paddingBlock: sizes.noticePaddingY,
  },
  muted: { color: colors.mutedForeground },
  selectable: { userSelect: "text" },
  actions: {
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: sizes.noticeActionGap,
    paddingBlock: sizes.noticePaddingY,
  },
  close: {
    display: "flex",
    alignItems: "center",
    flexShrink: 0,
    paddingInlineEnd: sizes.noticePaddingEnd,
  },
})

const tiles = css.create({
  info: { backgroundColor: tints.noticeInfo },
  degraded: { backgroundColor: tints.noticeDegraded },
  unavailable: { backgroundColor: tints.noticeUnavailable },
})
