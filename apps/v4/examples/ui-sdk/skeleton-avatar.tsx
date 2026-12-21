import { Skeleton, TextLineSkeleton } from "@/styles/ui-sdk-vega/ui/skeleton"

export function SkeletonAvatar() {
  return (
    <div className="flex w-fit items-center gap-4">
      <Skeleton className="size-10 shrink-0" />
      <div className="grid gap-2">
        <TextLineSkeleton type="body" width="150px" />
        <TextLineSkeleton type="metadata" width="100px" />
      </div>
    </div>
  )
}
