import { useMediaQuery } from "@/registry/bases/ui-sdk/hooks/use-media-query"

export function useIsMobile() {
  return useMediaQuery("(max-width: 767px)")
}
