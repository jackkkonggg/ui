import { Button } from "../ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../ui/card";

export default function CardDemo() {
  return (
    <Card data-part-demo="">
      <CardHeader>
        <CardTitle>Downloads</CardTitle>
        <CardDescription>Saved to this device, so they play without a connection.</CardDescription>
        <CardAction>
          <Button size="sm" variant="ghost">
            Manage
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <p className="type-body" style={{ margin: 0 }}>
          Arrival, Dune: Part Two and three episodes of Severance use 6.2 GB of 16 GB.
        </p>
      </CardContent>
      <CardFooter>
        <Button variant="solid">Find more</Button>
        <Button>Remove all</Button>
      </CardFooter>
    </Card>
  );
}
