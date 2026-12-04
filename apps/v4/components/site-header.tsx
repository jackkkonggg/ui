"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { ArrowElbowDownLeft } from "@phosphor-icons/react/dist/ssr/ArrowElbowDownLeft"
import { FileText } from "@phosphor-icons/react/dist/ssr/FileText"
import { GithubLogo } from "@phosphor-icons/react/dist/ssr/GithubLogo"
import { List } from "@phosphor-icons/react/dist/ssr/List"
import { MagnifyingGlass } from "@phosphor-icons/react/dist/ssr/MagnifyingGlass"
import { X } from "@phosphor-icons/react/dist/ssr/X"

import type { NavigationGroup } from "@/components/docs-navigation"
import { DocsLinks } from "@/components/docs-sidebar"
import { AppearanceControl } from "@/vega/ui/appearance-control"
import {
  Command, CommandEmpty, CommandGroup, CommandGroupLabel, CommandInput,
  CommandItem, CommandItemIcon, CommandList,
} from "@/vega/ui/command"
import {
  Dialog, DialogBackdrop, DialogClose, DialogContent, DialogShortcut, DialogTitle, DialogTrigger,
} from "@/vega/ui/dialog"

function DocsSearch({ groups }: { groups: NavigationGroup[] }) {
  const [open, setOpen] = React.useState(false)
  const router = useRouter()
  const inputId = React.useId()
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger shortcut="mod+k" variant="outline" className="docs-search-trigger" aria-label="Search documentation">
        <MagnifyingGlass aria-hidden="true" />
        <span>Search documentation…</span>
        <DialogShortcut />
      </DialogTrigger>
      <DialogBackdrop className="docs-dialog-backdrop" />
      <DialogContent className="docs-search-dialog" initialFocus={() => document.getElementById(inputId)}>
        <DialogTitle className="docs-visually-hidden">Search documentation</DialogTitle>
        <Command
          onAction={(href) => {
            setOpen(false)
            router.push(href)
          }}
        >
          <div data-slot="row" className="docs-search-input-row">
            <MagnifyingGlass aria-hidden="true" />
            <CommandInput id={inputId} aria-label="Search pages" placeholder="Search pages…" />
            <DialogClose variant="ghost" size="sm" iconOnly aria-label="Close search"><X /></DialogClose>
          </div>
          <CommandEmpty>No pages found.</CommandEmpty>
          <CommandList aria-label="Pages">
            {groups.map((group) => (
              <CommandGroup key={group.title}>
                <CommandGroupLabel>{group.title}</CommandGroupLabel>
                {group.links.map((link) => (
                  <CommandItem key={link.href} value={link.href} label={link.title} keywords={[group.title]}>
                    <CommandItemIcon><FileText aria-hidden="true" /></CommandItemIcon>
                    {link.title}
                    <ArrowElbowDownLeft aria-hidden="true" className="docs-result-enter" />
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  )
}

function MobileNav({ groups }: { groups: NavigationGroup[] }) {
  const [open, setOpen] = React.useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger variant="ghost" iconOnly className="docs-mobile-trigger" aria-label="Open navigation"><List /></DialogTrigger>
      <DialogBackdrop className="docs-dialog-backdrop" />
      <DialogContent className="docs-mobile-dialog" initialFocus="content">
        <div className="docs-mobile-heading">
          <DialogTitle>Navigation</DialogTitle>
          <DialogClose variant="ghost" iconOnly aria-label="Close navigation"><X /></DialogClose>
        </div>
        <div className="docs-mobile-links">
          <DocsLinks groups={groups} onNavigate={() => setOpen(false)} />
        </div>
      </DialogContent>
    </Dialog>
  )
}

export function SiteHeader({ groups, primary }: {
  groups: NavigationGroup[]
  primary: NavigationGroup["links"]
}) {
  const pathname = usePathname()
  const current = primary.findLast((link) => pathname === link.href || pathname.startsWith(link.href + "/"))
  const pages = [...groups, { title: "Examples", links: primary.filter((link) => link.href === "/monitoring") }]
  return (
    <header className="docs-header">
      <a className="docs-skip" href={pathname.startsWith("/docs") ? "#docs-content" : "#main-content"}>Skip to content</a>
      <div className="container-wrapper docs-header-inner">
        <MobileNav groups={pages} />
        <Link href="/" className="docs-brand" aria-label="Vega home">
          <i aria-hidden="true" />Vega
        </Link>
        <nav aria-label="Main" className="docs-primary-nav">
          {primary.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={current?.href === link.href ? (pathname === link.href ? "page" : "location") : undefined}
            >
              {link.title}
            </Link>
          ))}
        </nav>
        <div className="docs-header-actions">
          <DocsSearch groups={pages} />
          <span aria-hidden="true" className="docs-header-divider" />
          <a href="https://github.com/jackkkonggg/ui" className="docs-github" aria-label="Vega on GitHub" title="GitHub">
            <GithubLogo aria-hidden="true" size={20} weight="bold" />
          </a>
          <AppearanceControl />
        </div>
      </div>
    </header>
  )
}
