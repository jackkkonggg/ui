import { ArrowUpIcon } from "@phosphor-icons/react/ssr"

import { Button } from "@/registry/bases/ui-sdk/ui/button"

export default function ButtonRounded() {
  return (
    <div className="flex flex-col gap-8">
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
