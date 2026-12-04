"use client"

import * as React from "react"
import { useOrigin } from "@/hooks/use-origin"
import {
  ShareIcon as Share03Icon,
  CheckIcon as Tick02Icon,
} from "@phosphor-icons/react/ssr"

import { copyToClipboardWithMeta } from "@/components/copy-button"
import { Button } from "@/styles/ui-sdk-vega/ui/button"
import { usePresetCode } from "@/app/(app)/(create)/hooks/use-design-system"
import { useDesignSystemSearchParams } from "@/app/(app)/(create)/lib/search-params"

export function ShareButton() {
  const origin = useOrigin()
  const [params] = useDesignSystemSearchParams()
  const presetCode = usePresetCode()
  const [hasCopied, setHasCopied] = React.useState(false)

  const shareUrl = React.useMemo(() => {
    const searchParams = new URLSearchParams({
      preset: presetCode,
      item: params.item,
    })

    if (params.pointer) {
      searchParams.set("pointer", "true")
    }

    return `${origin}/create?${searchParams.toString()}`
  }, [origin, params.item, params.pointer, presetCode])

  React.useEffect(() => {
    if (hasCopied) {
      const timer = setTimeout(() => setHasCopied(false), 2000)
      return () => clearTimeout(timer)
    }
  }, [hasCopied])

  const handleCopy = React.useCallback(() => {
    copyToClipboardWithMeta(shareUrl, {
      name: "copy_create_share_url",
      properties: {
        url: shareUrl,
      },
    })
    setHasCopied(true)
  }, [shareUrl])

  return (
    <Button variant="outline" className="hidden md:flex" onClick={handleCopy}>
      {hasCopied ? (
        <Tick02Icon strokeWidth={2} data-icon="inline-start" />
      ) : (
        <Share03Icon strokeWidth={2} data-icon="inline-start" />
      )}
      Share
    </Button>
  )
}
