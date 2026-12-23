import { css, html } from "react-strict-dom"

import { Button } from "../button/button"
import { Loader } from "../loader/loader"
import { breaks, roles } from "../text"
import { colors, sizes } from "../values.css"

/**
 * A sentence that something did not load, with Retry beside it. `boxed` stands above content that stays, spread across
 * the content's width; without it the line takes the content's place.
 */
export function RetryLine({
  message,
  label = "Retry",
  onRetry,
  retrying = false,
  disabled = false,
  boxed = false,
  role = boxed ? "status" : "alert",
  testId,
}: {
  message: string
  /** Names the button where "Retry" alone would not say what ("Retry filmography"). */
  label?: string
  onRetry: () => void
  /** The next read is on its way. */
  retrying?: boolean
  disabled?: boolean
  boxed?: boolean
  role?: "alert" | "status"
  testId?: string
}) {
  return (
    <html.div
      role={role}
      data-testid={testId}
      style={[styles.line, boxed && styles.boxed]}
    >
      <html.div style={styles.words}>
        <html.p style={[roles.bodySm, breaks.pretty, styles.message]}>
          {message}
        </html.p>
      </html.div>
      <Button
        size="sm"
        variant="secondary"
        disabled={disabled || retrying}
        onPress={onRetry}
      >
        {retrying ? <Loader label="Retrying" size="glyph" /> : label}
      </Button>
    </html.div>
  )
}

const styles = css.create({
  line: {
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: sizes.retryLineGap,
  },
  boxed: {
    justifyContent: "space-between",
    columnGap: sizes.retryLineBoxGapX,
    rowGap: sizes.retryLineBoxGapY,
    paddingInline: sizes.retryLineBoxPaddingX,
    paddingBlock: sizes.retryLineBoxPaddingY,
    borderWidth: sizes.retryLineBorderWidth,
    borderStyle: "solid",
    borderColor: colors.border,
  },
  words: { flexShrink: 1, minWidth: 0 },
  message: { margin: 0, color: colors.mutedForeground },
})
