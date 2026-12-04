import { DownloadSimple } from "@phosphor-icons/react/dist/ssr/DownloadSimple";
import { Button } from "../ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "../ui/empty";

export default function EmptyDemo() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <DownloadSimple aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>No downloads yet</EmptyTitle>
        <EmptyDescription>Download a film or an episode to watch it without a connection.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="solid">Browse films</Button>
      </EmptyContent>
    </Empty>
  );
}
