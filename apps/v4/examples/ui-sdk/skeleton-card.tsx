import { Card, CardContent, CardHeader } from "@/styles/ui-sdk-vega/ui/card"
import { Skeleton, TextLineSkeleton } from "@/styles/ui-sdk-vega/ui/skeleton"

export function SkeletonCard() {
  return (
    <Card className="w-full max-w-xs">
      <CardHeader>
        <TextLineSkeleton type="card-title" width="66.67%" />
        <TextLineSkeleton type="card-meta" width="50%" />
      </CardHeader>
      <CardContent>
        <Skeleton className="aspect-video w-full" />
      </CardContent>
    </Card>
  )
}
