import { Skeleton } from "../ui/skeleton";

export default function SkeletonDemo() {
  return (
    <div data-slot="stack" data-part-demo="" aria-busy="true" aria-label="Loading episode">
      <Skeleton style={{ aspectRatio: "16 / 9" }} />
      <Skeleton style={{ width: "60%", height: "1.25rem" }} />
      <Skeleton style={{ width: "85%", height: "0.875rem" }} />
    </div>
  );
}
