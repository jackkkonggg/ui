import { css, html } from "react-strict-dom"

import { layers } from "../layers"
import { Sheet } from "../sheet/sheet"
import { SheetTrigger } from "../sheet/sheet-trigger"
import { sizes } from "../values.css"
import { DialogBody, DialogDescriptionFace } from "./dialog-face"
import type { DialogProps } from "./dialog.types"

/** The sheet owns scrolling, dismissal and safe areas. Long descriptions scroll with the contents. */
export function DialogSheet({
  trigger,
  open,
  onOpenChange,
  onExited,
  title,
  description,
  compactSheet,
  showCloseButton = true,
  dismissible,
  children,
  actions,
  initialAction = 0,
}: DialogProps & { open: boolean; onOpenChange: (next: boolean) => void }) {
  return (
    <>
      {trigger && (
        <SheetTrigger>
          {trigger({ open, onPress: () => onOpenChange(true) })}
        </SheetTrigger>
      )}
      <Sheet
        open={open}
        onOpenChange={onOpenChange}
        onExited={onExited}
        dismissible={dismissible}
        showCloseButton={showCloseButton}
        title={title}
        rest={compactSheet}
      >
        <html.div style={[layers.column, styles.body]}>
          <DialogBody actions={actions} autoFocusAction={initialAction}>
            {description && (
              <DialogDescriptionFace>{description}</DialogDescriptionFace>
            )}
            {children}
          </DialogBody>
        </html.div>
      </Sheet>
    </>
  )
}

const styles = css.create({
  body: {
    minWidth: 0,
    flexShrink: 0,
    gap: sizes.sheetHeaderPaddingX,
    paddingTop: sizes.sheetHeaderPaddingBottom,
    paddingInline: sizes.sheetPhoneHeaderPaddingStart,
    paddingBottom: sizes.sheetPhoneHeaderPaddingStart,
  },
})
