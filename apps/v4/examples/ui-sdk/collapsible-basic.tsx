"use client"

import { Button } from "@/styles/ui-sdk-vega/ui/button"
import { Card, CardContent } from "@/styles/ui-sdk-vega/ui/card"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/styles/ui-sdk-vega/ui/collapsible"
import { MorphIcon } from "@/styles/ui-sdk-vega/ui/morph-icon"

export function CollapsibleBasic() {
  return (
    <Card className="mx-auto w-full max-w-sm">
      <CardContent>
        <Collapsible className="rounded-md data-open:bg-muted">
          <CollapsibleTrigger
            render={<Button variant="ghost" className="w-full" />}
          >
            {({ open }) => (
              <>
                Product details
                <MorphIcon name="chevron" active={open} className="ms-auto" />
              </>
            )}
          </CollapsibleTrigger>
          <CollapsibleContent className="flex flex-col items-start gap-2 p-2.5 pt-0 text-sm">
            <div>
              This panel can be expanded or collapsed to reveal additional
              content.
            </div>
            <Button size="xs">Learn More</Button>
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
    </Card>
  )
}
