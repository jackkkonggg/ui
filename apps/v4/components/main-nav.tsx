"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "cn"

import { buttonVariants } from "@/styles/ui-sdk-vega/ui/button"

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
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={pathname === item.href ? "page" : undefined}
          className={cn(
            buttonVariants({ variant: "ghost", size: "sm" }),
            "px-2.5 aria-[current=page]:bg-muted"
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  )
}
