"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "cn"

import { PAGES_NEW } from "@/lib/docs"
import { Button } from "@/styles/ui-sdk-vega/ui/button"

export function MainNav({
  items,
  className,
  ...props
}: React.ComponentProps<"nav"> & {
  items: { href: string; label: string }[]
}) {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Primary"
      className={cn("items-center gap-0", className)}
      {...props}
    >
      <Link href="/" className="mr-4 font-semibold tracking-tight">
        Vega
      </Link>
      {items.map((item) => (
        <Button
          key={item.href}
          variant="ghost"
          render={
            <Link
              href={item.href}
              data-active={pathname === item.href}
              data-new={PAGES_NEW.includes(item.href)}
              className="relative items-center"
            />
          }
          size="sm"
          className="px-2.5"
        >
          {item.label}
        </Button>
      ))}
    </nav>
  )
}
