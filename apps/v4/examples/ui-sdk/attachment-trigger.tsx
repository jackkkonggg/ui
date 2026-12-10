"use client"

import * as React from "react"
import {
  CheckIcon,
  CopyIcon,
  FileSearchIcon,
  XIcon,
} from "@phosphor-icons/react/dist/ssr"

import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
} from "@/styles/ui-sdk-vega/ui/attachment"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/styles/ui-sdk-vega/ui/dialog"

export function AttachmentTriggerDemo() {
  const [visible, setVisible] = React.useState(true)
  const { isCopied, copyToClipboard } = useCopyToClipboard()

  if (!visible) return null

  return (
    <div className="mx-auto w-full max-w-sm py-12">
      <Dialog>
        <Attachment id="attachment-research-summary" className="w-full">
          <AttachmentMedia>
            <FileSearchIcon />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>research-summary.pdf</AttachmentTitle>
            <AttachmentDescription>Open preview dialog</AttachmentDescription>
          </AttachmentContent>
          <AttachmentActions>
            <AttachmentAction
              aria-label={isCopied ? "Link copied" : "Copy link"}
              onClick={() => {
                const url = new URL(window.location.href)
                url.hash = "attachment-research-summary"
                void copyToClipboard(url.href)
              }}
            >
              {isCopied ? <CheckIcon /> : <CopyIcon />}
            </AttachmentAction>
            <AttachmentAction
              aria-label="Remove research-summary.pdf"
              onClick={() => setVisible(false)}
            >
              <XIcon />
            </AttachmentAction>
          </AttachmentActions>
          <DialogTrigger
            render={
              <AttachmentTrigger aria-label="Preview research-summary.pdf" />
            }
          />
        </Attachment>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>research-summary.pdf</DialogTitle>
            <DialogDescription>
              The attachment trigger fills the card and opens the dialog, while
              the actions stay independently clickable above it.
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  )
}
