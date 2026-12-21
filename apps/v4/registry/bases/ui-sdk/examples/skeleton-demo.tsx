import { Skeleton, TextLineSkeleton } from "@/registry/bases/ui-sdk/ui/skeleton"

export default function SkeletonDemo() {
  return (
    <div className="flex w-full max-w-sm items-center gap-4">
      <Skeleton className="size-12 shrink-0" />
      <div className="min-w-0 flex-1">
        <TextLineSkeleton type="body" width="80%" />
        <TextLineSkeleton type="metadata" width="55%" />
      </div>
    </div>
  )
}
