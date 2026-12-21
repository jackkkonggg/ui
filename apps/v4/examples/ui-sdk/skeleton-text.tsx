import { TextLineSkeleton } from "@/styles/ui-sdk-vega/ui/skeleton"

export function SkeletonText() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <TextLineSkeleton type="body" width="100%" />
      <TextLineSkeleton type="body" width="100%" />
      <TextLineSkeleton type="body" width="75%" />
    </div>
  )
}
