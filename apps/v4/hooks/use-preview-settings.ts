"use client"

import { useEffect, useState, type RefObject } from "react"
import { useSearchParams } from "next/navigation"

import type { DesignSystemSearchParams } from "@/app/(app)/(create)/lib/search-params"
import type { TypesetSearchParams } from "@/app/(app)/(typeset)/lib/search-params"

type PreviewSettings = {
  "design-system-params": DesignSystemSearchParams
  "typeset-params": TypesetSearchParams
}

export function usePreviewHref(path: string) {
  const query = useSearchParams().toString()
  return query ? `${path}?${query}` : path
}

export function useSendPreviewSettings<C extends keyof PreviewSettings>(
  frame: RefObject<HTMLIFrameElement | null>,
  channel: C,
  settings: PreviewSettings[C]
) {
  useEffect(() => {
    const send = () =>
      frame.current?.contentWindow?.postMessage(
        { type: channel, data: settings },
        window.location.origin
      )
    function onReady(event: MessageEvent) {
      if (
        event.origin === window.location.origin &&
        event.source === frame.current?.contentWindow &&
        event.data?.type === `${channel}-ready`
      )
        send()
    }
    window.addEventListener("message", onReady)
    send()
    return () => window.removeEventListener("message", onReady)
  }, [frame, channel, settings])
}

export function usePreviewSettings<C extends keyof PreviewSettings>(
  channel: C,
  standalone: PreviewSettings[C]
) {
  const [settings, setSettings] = useState<PreviewSettings[C] | null>(null)
  useEffect(() => {
    if (window.parent === window) return
    function onSettings(event: MessageEvent) {
      if (
        event.origin === window.location.origin &&
        event.source === window.parent &&
        event.data?.type === channel &&
        event.data.data
      ) {
        setSettings(event.data.data)
      }
    }
    window.addEventListener("message", onSettings)
    window.parent.postMessage(
      { type: `${channel}-ready` },
      window.location.origin
    )
    return () => window.removeEventListener("message", onSettings)
  }, [channel])
  return settings ?? standalone
}
