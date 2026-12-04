"use client"

import { useState } from "react"
import { Check } from "@phosphor-icons/react/dist/ssr/Check"
import { CopySimple } from "@phosphor-icons/react/dist/ssr/CopySimple"
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"
import { Button } from "@/vega/ui/button"

export function CopyText({ value, label, showLabel = false }: { value: string; label: string; showLabel?: boolean }) {
  const { isCopied, copyToClipboard } = useCopyToClipboard()
  const [failed, setFailed] = useState(false)
  const text = failed ? "Copy failed" : isCopied ? "Copied" : label

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      iconOnly={!showLabel}
      className="docs-copy"
      aria-label={text}
      title={text}
      onClick={async () => setFailed(!(await copyToClipboard(value)))}
    >
      {isCopied ? <Check aria-hidden /> : <CopySimple aria-hidden />}
      {showLabel && <span>{text}</span>}
      <span className="docs-visually-hidden" role="status">{failed || isCopied ? text : ""}</span>
    </Button>
  )
}

export function DocsCopyPage({ page }: { page: string }) {
  return <CopyText value={page} label="Copy page" showLabel />
}
