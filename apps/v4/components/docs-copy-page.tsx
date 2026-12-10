"use client"

import { CheckIcon, CopyIcon } from "@phosphor-icons/react/ssr"

import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"
import { Button, buttonVariants } from "@/styles/ui-sdk-vega/ui/button"

export function DocsCopyPage({ page, url }: { page: string; url: string }) {
  const { isCopied, copyToClipboard } = useCopyToClipboard()
  return (
    <div className="flex items-center gap-1">
      <Button
        variant="secondary"
        size="sm"
        onClick={() => copyToClipboard(page)}
      >
        {isCopied ? <CheckIcon /> : <CopyIcon />}
        {isCopied ? "Copied" : "Copy page"}
      </Button>
      <a
        href={url === "/docs" ? "/llm" : `${url}.md`}
        className={buttonVariants({ variant: "ghost", size: "sm" })}
      >
        Markdown
      </a>
    </div>
  )
}
