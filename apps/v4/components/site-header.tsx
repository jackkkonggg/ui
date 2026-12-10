import Link from "next/link"

import { examplePages, siteConfig } from "@/lib/config"
import { docsNavigation } from "@/lib/source"
import { CommandMenu } from "@/components/command-menu"
import { GitHubLink } from "@/components/github-link"
import { MainNav } from "@/components/main-nav"
import { MobileNav } from "@/components/mobile-nav"
import { ModeSwitcher } from "@/components/mode-switcher"
import { Separator } from "@/styles/ui-sdk-vega/ui/separator"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 w-full bg-background">
      <div className="container-wrapper px-3 sm:px-6">
        <div className="flex h-(--header-height) items-center 3xl:fixed:container">
          <Link
            href="/"
            aria-label="Vega Design home"
            className="me-3 inline-flex h-11 shrink-0 items-center gap-2 rounded-sm whitespace-nowrap text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:me-4 sm:gap-2.5"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-[11px] -skew-x-[14deg] gap-[1.5px] sm:h-[15px] sm:gap-0.5"
            >
              <span className="w-[3px] bg-current sm:w-1" />
              <span className="w-[1.5px] bg-current" />
            </span>
            <span className="text-base font-bold tracking-[0.22em] sm:text-lg">
              VEGA
            </span>
            <span className="border-s border-border ps-2 text-sm leading-none font-light tracking-[0.04em] text-muted-foreground sm:ps-2.5 sm:text-base">
              Design
            </span>
          </Link>
          <MobileNav
            groups={docsNavigation}
            items={siteConfig.navItems}
            className="flex lg:hidden"
          />
          <MainNav items={siteConfig.navItems} className="hidden lg:flex" />
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <CommandMenu
              groups={[
                ...docsNavigation,
                { label: "Full-page examples", items: examplePages },
              ]}
              navItems={siteConfig.navItems}
            />
            <div className="hidden sm:block">
              <GitHubLink />
            </div>
            <Separator orientation="vertical" className="h-4!" />
            <ModeSwitcher />
          </div>
        </div>
      </div>
    </header>
  )
}
