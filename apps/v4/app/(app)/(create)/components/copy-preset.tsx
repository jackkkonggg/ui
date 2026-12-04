"use client"

import * as React from "react"
import { useOrigin } from "@/hooks/use-origin"
import { cn } from "cn"

import { copyToClipboardWithMeta } from "@/components/copy-button"
import { Button } from "@/styles/ui-sdk-vega/ui/button"
import { usePresetCode } from "@/app/(app)/(create)/hooks/use-design-system"

export function CopyPreset({ className }: React.ComponentProps<typeof Button>) {
  const origin = useOrigin()
  const presetCode = usePresetCode()
  const presetFlag = `--preset "${origin}/init?preset=${presetCode}"`
  const [hasCopied, setHasCopied] = React.useState(false)
  const label = hasCopied ? "Copied" : `--preset ${presetCode}`

  React.useEffect(() => {
    if (hasCopied) {
      const timer = setTimeout(() => setHasCopied(false), 2000)
      return () => clearTimeout(timer)
    }
  }, [hasCopied])

  const handleCopy = React.useCallback(() => {
    copyToClipboardWithMeta(presetFlag, {
      name: "copy_preset_command",
      properties: {
        preset: presetCode,
      },
    })
    setHasCopied(true)
  }, [presetCode, presetFlag])

  return (
    <Button
      variant="outline"
      onClick={handleCopy}
      title={label}
      className={cn(
        "touch-manipulation bg-transparent! px-2! py-0! text-sm! transition-none select-none hover:bg-muted! pointer-coarse:h-10!",
        className
      )}
    >
      <span className="block min-w-0 truncate">{label}</span>
    </Button>
  )
}
