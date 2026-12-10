"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { examplePages } from "@/lib/config"
import { buttonVariants } from "@/styles/ui-sdk-vega/ui/button"

export function ExamplesNav() {
  const pathname = usePathname()
  return (
    <nav
      aria-label="Full-page examples"
      className="flex flex-wrap justify-center gap-1"
    >
      {examplePages.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className={buttonVariants({
            variant: pathname === href ? "secondary" : "outline",
            size: "sm",
          })}
        >
          {label}
        </Link>
      ))}
    </nav>
  )
}
