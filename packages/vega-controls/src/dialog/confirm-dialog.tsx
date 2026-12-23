import { useState } from "react"
import { css, html } from "react-strict-dom"

import { breaks, roles } from "../text"
import { colors } from "../values.css"
import { Dialog } from "./dialog"
import type { ConfirmDialogProps } from "./dialog.types"

export type { ConfirmDialogProps }

/**
 * Cancel takes initial focus. Both actions stay disabled while a request is in flight.
 * A failure leaves the dialog open so the viewer can retry.
 */
export function ConfirmDialog({
  open = true,
  onExited,
  title,
  description,
  cancelLabel = "Cancel",
  confirmLabel,
  tone,
  onConfirm,
  onClose,
  children,
}: ConfirmDialogProps) {
  const [pending, setPending] = useState(false)
  const [issue, setIssue] = useState<string | null>(null)

  function close() {
    setIssue(null)
    onClose()
  }

  async function confirm() {
    const action = onConfirm()
    if (!action) return
    setPending(true)
    setIssue(null)
    const failure = await action.catch((error: unknown) =>
      error instanceof Error ? error.message : String(error)
    )
    setPending(false)
    if (failure === null) close()
    else setIssue(failure)
  }

  return (
    <Dialog
      open={open}
      onExited={onExited}
      onOpenChange={(next) => {
        if (!next && !pending) close()
      }}
      title={title}
      description={description}
      showCloseButton={false}
      dismissible={!pending}
      initialAction={0}
      actions={[
        {
          label: cancelLabel,
          variant: "secondary",
          disabled: pending,
          onPress: close,
        },
        {
          label: confirmLabel,
          variant: tone,
          disabled: pending,
          onPress: () => void confirm(),
        },
      ]}
    >
      {children}
      {issue !== null && (
        <html.div role="alert" style={styles.issue}>
          <html.span style={[roles.bodySm, styles.message, breaks.pretty]}>
            {issue}
          </html.span>
        </html.div>
      )}
    </Dialog>
  )
}

const styles = css.create({
  issue: { display: "flex" },
  message: { color: colors.destructive },
})
