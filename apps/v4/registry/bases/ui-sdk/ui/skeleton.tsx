import { cn } from "cn"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      aria-hidden
      data-slot="skeleton"
      className={cn("cn-skeleton", className)}
      {...props}
    />
  )
}

function TextLineSkeleton({
  type,
  width = "100%",
  className,
}: {
  type: string
  width?: React.CSSProperties["width"]
  className?: string
}) {
  return (
    <div
      aria-hidden
      data-vega-type={type}
      className={className}
      style={{ display: "flex", alignItems: "center", height: "1lh" }}
    >
      <Skeleton style={{ height: "1em", width }} />
    </div>
  )
}

export { Skeleton, TextLineSkeleton }
