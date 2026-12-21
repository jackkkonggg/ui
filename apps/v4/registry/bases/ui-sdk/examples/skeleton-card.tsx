import { Skeleton, TextLineSkeleton } from "@/registry/bases/ui-sdk/ui/skeleton"

export default function SkeletonCard() {
  return (
    <div className="flex flex-col space-y-3">
      <Skeleton className="h-[125px] w-[250px]" />
      <div className="space-y-2">
        <TextLineSkeleton type="body" width="250px" />
        <TextLineSkeleton type="metadata" width="200px" />
      </div>
    </div>
  )
}
