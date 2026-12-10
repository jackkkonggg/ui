"use client"

import * as React from "react"
import {
  CheckIcon,
  ClockIcon,
  FileTextIcon,
  FileXIcon as FileWarningIcon,
  ArrowClockwiseIcon as RefreshCwIcon,
  XIcon,
} from "@phosphor-icons/react/dist/ssr"

import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@/styles/ui-sdk-vega/ui/attachment"
import { Spinner } from "@/styles/ui-sdk-vega/ui/spinner"

type FileState = "idle" | "uploading" | "processing" | "error" | "done"

const files = [
  { name: "selected-file.pdf", state: "idle", description: "Ready to upload" },
  {
    name: "design-system.zip",
    state: "uploading",
    description: "Uploading · 64%",
  },
  {
    name: "market-research.pdf",
    state: "processing",
    description: "Processing document",
  },
  {
    name: "financial-model.xlsx",
    state: "error",
    description: "Upload failed. Try again.",
  },
  {
    name: "uploaded-report.pdf",
    state: "done",
    description: "Uploaded · 1.8 MB",
  },
] satisfies { name: string; state: FileState; description: string }[]

const icons = {
  idle: ClockIcon,
  uploading: Spinner,
  processing: FileTextIcon,
  error: FileWarningIcon,
  done: CheckIcon,
}

function FileExample({
  file,
  onRemove,
}: {
  file: (typeof files)[number]
  onRemove: () => void
}) {
  const [state, setState] = React.useState<FileState>(file.state)
  React.useEffect(() => {
    if (file.state !== "error" || state !== "uploading") return
    const timer = window.setTimeout(() => setState("done"), 1200)
    return () => window.clearTimeout(timer)
  }, [file.state, state])
  const description =
    state === file.state
      ? file.description
      : state === "uploading"
        ? "Retrying upload…"
        : "Uploaded"
  const Icon = icons[state]

  return (
    <Attachment state={state} className="w-full">
      <AttachmentMedia>
        <Icon />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>{file.name}</AttachmentTitle>
        <AttachmentDescription aria-live="polite">
          {description}
        </AttachmentDescription>
      </AttachmentContent>
      <AttachmentActions>
        {state === "error" && (
          <AttachmentAction
            aria-label="Retry upload"
            onClick={() => setState("uploading")}
          >
            <RefreshCwIcon />
          </AttachmentAction>
        )}
        <AttachmentAction
          aria-label={
            state === "uploading" ? "Cancel upload" : `Remove ${file.name}`
          }
          onClick={onRemove}
        >
          <XIcon />
        </AttachmentAction>
      </AttachmentActions>
    </Attachment>
  )
}

export function AttachmentStates() {
  const [attachments, setAttachments] = React.useState(files)
  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-2 py-12">
      {attachments.map((file) => (
        <FileExample
          key={file.name}
          file={file}
          onRemove={() =>
            setAttachments((current) =>
              current.filter((item) => item.name !== file.name)
            )
          }
        />
      ))}
    </div>
  )
}
