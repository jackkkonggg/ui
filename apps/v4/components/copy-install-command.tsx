"use client"

import { CheckIcon, TerminalIcon } from "@phosphor-icons/react/ssr"

import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"
import { Button } from "@/styles/ui-sdk-vega/ui/button"

export function CopyInstallCommand({
  name,
  showCommand = false,
}: {
  name: string
  showCommand?: boolean
}) {
  const { copyToClipboard, isCopied } = useCopyToClipboard()
  const command = `npx shadcn@latest add @vega/${name}`
  return (
    <Button
      variant="outline"
      size="sm"
      className="w-fit shrink-0 gap-1 px-2 shadow-none"
      aria-label={`Copy install command for ${name}`}
      title={command}
      onClick={() => copyToClipboard(command)}
    >
      {isCopied ? <CheckIcon /> : <TerminalIcon />}
      {showCommand && (
        <span className="hidden lg:inline">
          {isCopied ? "Copied" : command}
        </span>
      )}
      <span className={showCommand ? "lg:hidden" : undefined}>
        {isCopied ? "Copied" : "Copy install"}
      </span>
    </Button>
  )
}
