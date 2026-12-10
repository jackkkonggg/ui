"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "cn"

import type { DocsNavigation } from "@/lib/source"
import { Button } from "@/styles/ui-sdk-vega/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/styles/ui-sdk-vega/ui/popover"

export function MobileNav({
  groups,
  items,
  className,
}: {
  groups: DocsNavigation
  items: { href: string; label: string }[]
  className?: string
}) {
  const [open, setOpen] = React.useState(false)
  const pathname = usePathname()

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            className={cn(
              "extend-touch-target h-8 touch-manipulation items-center justify-start gap-2.5 p-0! hover:bg-transparent focus-visible:bg-transparent focus-visible:ring-0 active:bg-transparent max-sm:w-8 max-sm:justify-center dark:hover:bg-transparent",
              className
            )}
          />
        }
      >
        <div className="relative flex h-8 w-4 items-center justify-center">
          <div className="relative size-4">
            <span
              className={cn(
                "absolute left-0 block h-0.5 w-4 bg-foreground transition-all duration-100",
                open ? "top-[0.4rem] -rotate-45" : "top-1"
              )}
            />
            <span
              className={cn(
                "absolute left-0 block h-0.5 w-4 bg-foreground transition-all duration-100",
                open ? "top-[0.4rem] rotate-45" : "top-2.5"
              )}
            />
          </div>
          <span className="sr-only">Toggle Menu</span>
        </div>
        <span className="hidden h-8 items-center text-lg leading-none font-medium sm:flex">
          Menu
        </span>
      </PopoverTrigger>
      <PopoverContent
        className="no-scrollbar max-h-(--available-height) w-[min(100vw,var(--available-width))] overflow-y-auto rounded-none border-none bg-background p-0 shadow-none duration-100 data-open:animate-none!"
        align="start"
        side="bottom"
        alignOffset={-16}
        sideOffset={14}
      >
        <nav
          aria-label="Site navigation"
          className="flex flex-col gap-7 px-6 py-6"
        >
          {[{ label: "Menu", items }, ...groups].map((group) => (
            <div key={group.label} className="grid gap-2">
              <div className="text-sm font-medium text-muted-foreground">
                {group.label}
              </div>
              {group.items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={pathname === item.href ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className="flex min-h-10 items-center text-base font-medium hover:underline aria-[current=page]:underline"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          ))}
        </nav>
      </PopoverContent>
    </Popover>
  )
}
