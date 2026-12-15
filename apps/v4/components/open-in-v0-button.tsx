"use client"

import { cn } from "cn"

import { useOrigin } from "@/hooks/use-origin"
import { Icons } from "@/components/icons"
import { Button } from "@/styles/ui-sdk-vega/ui/button"

export function OpenInV0Button({
  name,
  className,
  ...props
}: React.ComponentProps<typeof Button> & { name: string }) {
  const url = new URL("/init/v0", useOrigin())
  url.searchParams.set("item", name)
  const query = new URLSearchParams({ url: url.toString() })
  return (
    <Button
      size="sm"
      render={
        <a
          href={`https://v0.dev/chat/api/open?${query}`}
          target="_blank"
          rel="noopener noreferrer"
        />
      }
      className={cn("h-[1.8rem] gap-1", className)}
      {...props}
    >
      Open in <Icons.v0 className="size-5" />
    </Button>
  )
}
