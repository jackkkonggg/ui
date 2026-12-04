import { Badge } from "../ui/badge";

export default function BadgeDemo() {
  return (
    <div data-demo-stack="">
      <div data-slot="row">
        <Badge>New episode</Badge>
        <Badge variant="solid">4K</Badge>
        <Badge variant="outline">PG-13</Badge>
        <Badge variant="destructive">Leaving soon</Badge>
      </div>
      <div data-slot="row">
        <Badge tone="ready" dot live size="lg">
          Streaming
        </Badge>
        <Badge tone="ready" dot>
          Ready
        </Badge>
        <Badge tone="warning" dot>
          Buffering
        </Badge>
        <Badge tone="critical" dot>
          Offline
        </Badge>
        <Badge tone="neutral">Queued</Badge>
      </div>
    </div>
  );
}
