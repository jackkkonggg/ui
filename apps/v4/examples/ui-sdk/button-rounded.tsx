import { ArrowUpIcon } from "@phosphor-icons/react/dist/ssr"

import { Button } from "@/styles/ui-sdk-vega/ui/button"

export default function ButtonRounded() {
  return (
    <div className="flex gap-2">
      <Button className="rounded-full">Get Started</Button>
      <Button
        aria-label="Move up"
        variant="outline"
        size="icon"
        className="rounded-full"
      >
        <ArrowUpIcon />
      </Button>
    </div>
  )
}
