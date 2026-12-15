import { useMediaQuery } from "@/hooks/use-media-query"

export function useIsMobile(mobileBreakpoint = 768) {
  return useMediaQuery(`(max-width: ${mobileBreakpoint - 1}px)`)
}
