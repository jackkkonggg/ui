import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { PageHeader, PageHeaderActions, PageHeaderDescription, PageHeaderTitle } from "../ui/page-header";

export default function PageHeaderDemo() {
  return (
    <div data-part-demo="wide" data-demo-stack="">
      <PageHeader>
        <PageHeaderTitle render={<h2 />}>Overview</PageHeaderTitle>
        <PageHeaderDescription>4 accounts · updated just now</PageHeaderDescription>
        <PageHeaderActions>
          <Button size="sm">Export</Button>
          <Button size="sm" variant="solid">
            New key
          </Button>
        </PageHeaderActions>
      </PageHeader>
      <PageHeader size="sm">
        <PageHeaderTitle render={<h3 />}>Throughput</PageHeaderTitle>
        <Badge>Live</Badge>
        <PageHeaderDescription>Last 3h · 10-minute buckets</PageHeaderDescription>
      </PageHeader>
    </div>
  );
}
