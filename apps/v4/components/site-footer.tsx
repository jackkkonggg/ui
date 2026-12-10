import Link from "next/link"

import { siteConfig } from "@/lib/config"

export function SiteFooter() {
  return (
    <footer className="group-has-[.docs-nav]/body:pb-20 group-has-[.section-soft]/body:bg-surface/40 group-has-[[data-slot=designer]]/body:hidden group-has-[[data-slot=docs]]/body:hidden group-has-[.docs-nav]/body:sm:pb-0 dark:bg-transparent dark:group-has-[.section-soft]/body:bg-surface/40 3xl:fixed:bg-transparent">
      <div className="container-wrapper px-4 xl:px-6">
        <div className="flex h-(--footer-height) items-center justify-between">
          <div className="w-full px-1 text-center text-xs leading-loose text-muted-foreground sm:text-sm">
            <Link
              href="/branding"
              className="font-medium underline underline-offset-4"
            >
              {siteConfig.name}
            </Link>{" "}
            is based on{" "}
            <a
              href="https://github.com/shadcn-ui/ui"
              className="font-medium underline underline-offset-4"
            >
              shadcn/ui
            </a>
            .{" "}
            <a
              href={siteConfig.links.github}
              target="_blank"
              rel="noreferrer"
              className="font-medium underline underline-offset-4"
            >
              Vega source on GitHub
            </a>
            .
          </div>
        </div>
      </div>
    </footer>
  )
}
