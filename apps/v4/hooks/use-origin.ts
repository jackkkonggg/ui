"use client"

import { siteConfig } from "@/lib/config"
import { useMounted } from "@/hooks/use-mounted"

export function useOrigin() {
  return useMounted() ? window.location.origin : siteConfig.url
}
