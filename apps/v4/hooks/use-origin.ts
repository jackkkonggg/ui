"use client"

import { useMounted } from "@/hooks/use-mounted"
import { siteConfig } from "@/lib/config"

export function useOrigin() {
  return useMounted() ? window.location.origin : siteConfig.url
}
