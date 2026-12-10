"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  ArrowBendDownLeftIcon as CornerDownLeftIcon,
  ArrowRightIcon as IconArrowRight,
  MagnifyingGlassIcon,
} from "@phosphor-icons/react/ssr"
import { cn } from "cn"
import { useDocsSearch } from "fumadocs-core/search/client"

import { UI_COMPONENTS } from "@/lib/components"
import { trackEvent } from "@/lib/events"
import { isShortcutInput } from "@/lib/keyboard-shortcuts"
import type { DocsNavigation } from "@/lib/source"
import { useConfig } from "@/hooks/use-config"
import { copyToClipboardWithMeta } from "@/components/copy-button"
import { Button } from "@/styles/ui-sdk-vega/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/styles/ui-sdk-vega/ui/command"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/styles/ui-sdk-vega/ui/dialog"
import { Separator } from "@/styles/ui-sdk-vega/ui/separator"
import { Spinner } from "@/styles/ui-sdk-vega/ui/spinner"

export function CommandMenu({
  groups,
  navItems,
  ...props
}: React.ComponentProps<typeof Dialog> & {
  groups: DocsNavigation
  navItems?: { href: string; label: string }[]
}) {
  const router = useRouter()
  const [config] = useConfig()
  const [open, setOpen] = React.useState(false)
  const [renderDelayedGroups, setRenderDelayedGroups] = React.useState(false)
  const [highlighted, setHighlighted] = React.useState<string | null>(null)
  const componentNames = React.useMemo(() => {
    const names = new Map<string, string>()
    for (const group of groups) {
      for (const item of group.items) {
        const name = item.href.split("/").pop()
        if (
          name &&
          item.href.includes("/components/") &&
          UI_COMPONENTS.some((value) => value === name)
        ) {
          names.set(`${group.label} ${item.label}`, name)
        }
      }
    }
    return names
  }, [groups])

  const { search, setSearch, query } = useDocsSearch({
    type: "fetch",
  })
  const packageManager = config.packageManager || "pnpm"
  const launcher = {
    npm: "npx",
    pnpm: "pnpm dlx",
    yarn: "yarn dlx",
    bun: "bunx",
  }[packageManager]

  // Track search queries with debouncing to avoid excessive tracking.
  const searchTimeoutRef = React.useRef<NodeJS.Timeout | undefined>(undefined)
  const lastTrackedQueryRef = React.useRef<string>("")

  const trackSearchQuery = React.useCallback((query: string) => {
    const trimmedQuery = query.trim()

    // Only track if the query is different from the last tracked query and has content.
    if (trimmedQuery && trimmedQuery !== lastTrackedQueryRef.current) {
      lastTrackedQueryRef.current = trimmedQuery
      trackEvent({
        name: "search_query",
        properties: {
          query: trimmedQuery,
          query_length: trimmedQuery.length,
        },
      })
    }
  }, [])

  const handleSearchChange = React.useCallback(
    (value: string) => {
      // Clear existing timeout.
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current)
      }

      // Set new timeout to debounce both search and tracking.
      searchTimeoutRef.current = setTimeout(() => {
        React.startTransition(() => {
          setSearch(value)
          trackSearchQuery(value)
        })
      }, 500)
    },
    [setSearch, trackSearchQuery]
  )

  // Cleanup timeout on unmount.
  React.useEffect(() => {
    if (open) {
      const frame = requestAnimationFrame(() => {
        setRenderDelayedGroups(true)
      })

      return () => {
        cancelAnimationFrame(frame)
      }
    }

    setRenderDelayedGroups(false)
  }, [open])

  React.useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current)
      }
    }
  }, [])

  const componentName = highlighted && componentNames.get(highlighted)
  const copyPayload = componentName
    ? `${launcher} shadcn@latest add @vega/${componentName}`
    : ""

  const runCommand = React.useCallback(
    (command: () => unknown) => {
      setOpen(false)
      command()
    },
    [setOpen]
  )

  const navItemsSection = React.useMemo(() => {
    if (!navItems || navItems.length === 0) {
      return null
    }

    return (
      <CommandGroup
        heading="Pages"
        className="p-0! **:[[cmdk-group-heading]]:scroll-mt-16 **:[[cmdk-group-heading]]:p-3! **:[[cmdk-group-heading]]:pb-1!"
      >
        {navItems.map((item) => (
          <CommandMenuItem
            key={item.href}
            value={`Navigation ${item.label}`}
            keywords={["nav", "navigation", item.label.toLowerCase()]}
            onSelect={() => {
              runCommand(() => router.push(item.href))
            }}
          >
            <IconArrowRight />
            {item.label}
          </CommandMenuItem>
        ))}
      </CommandGroup>
    )
  }, [navItems, runCommand, router])

  const pageGroupsSection = React.useMemo(() => {
    return groups.map((group) => {
      return (
        <CommandGroup
          key={group.label}
          heading={group.label}
          className="p-0! **:[[cmdk-group-heading]]:scroll-mt-16 **:[[cmdk-group-heading]]:p-3! **:[[cmdk-group-heading]]:pb-1!"
        >
          {group.items.map((item) => {
            const isComponent = item.href.includes("/components/")

            return (
              <CommandMenuItem
                key={item.href}
                value={`${group.label} ${item.label}`}
                keywords={isComponent ? ["component"] : undefined}
                onSelect={() => {
                  runCommand(() => router.push(item.href))
                }}
              >
                {isComponent ? (
                  <div className="aspect-square size-4 rounded-full border border-dashed border-muted-foreground" />
                ) : (
                  <IconArrowRight />
                )}
                {item.label}
              </CommandMenuItem>
            )
          })}
        </CommandGroup>
      )
    })
  }, [groups, runCommand, router])

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || e.key === "/") {
        if (isShortcutInput(e.target)) {
          return
        }

        e.preventDefault()
        setOpen((open) => !open)
      }

      if (open && copyPayload && e.key === "c" && (e.metaKey || e.ctrlKey)) {
        runCommand(() => {
          copyToClipboardWithMeta(copyPayload, {
            name: "copy_npm_command",
            properties: { command: copyPayload, pm: packageManager },
          })
        })
      }
    }

    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [open, copyPayload, runCommand, packageManager])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            className={cn(
              "relative size-8 justify-center rounded-md border-none bg-muted p-0 text-foreground shadow-none transition-colors hover:bg-muted/50 sm:w-auto sm:justify-start sm:px-3 md:w-48 lg:w-40 2xl:w-64 dark:bg-card"
            )}
            onClick={() => setOpen(true)}
            {...props}
          />
        }
      >
        <MagnifyingGlassIcon aria-hidden="true" />
        <span className="sr-only sm:not-sr-only">Search</span>
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="rounded-xl border-none bg-clip-padding p-2 pb-11 shadow-2xl ring-4 ring-neutral-200/80 dark:bg-neutral-900 dark:ring-neutral-800"
      >
        <DialogHeader className="sr-only">
          <DialogTitle>Search documentation...</DialogTitle>
          <DialogDescription>Search for a command to run...</DialogDescription>
        </DialogHeader>
        <Command
          className="rounded-none bg-transparent"
          filter="contains"
          onQueryChange={handleSearchChange}
          onValueChange={setHighlighted}
        >
          <div className="relative">
            <CommandInput placeholder="Search documentation..." />
            {query.isLoading && (
              <div className="pointer-events-none absolute top-1/2 right-3 z-10 flex -translate-y-1/2 items-center justify-center">
                <Spinner className="size-4 text-muted-foreground" />
              </div>
            )}
          </div>
          <CommandList className="no-scrollbar h-[min(20rem,calc(100dvh-8rem))] max-h-none scroll-pt-2 scroll-pb-1.5">
            <CommandEmpty className="text-muted-foreground data-empty:py-12">
              {query.isLoading ? "Searching..." : "No results found."}
            </CommandEmpty>
            {navItemsSection}
            {renderDelayedGroups ? (
              <>
                {pageGroupsSection}
                <SearchResults
                  setOpen={setOpen}
                  query={query}
                  search={search}
                />
              </>
            ) : null}
          </CommandList>
        </Command>
        <div className="absolute inset-x-0 bottom-0 z-20 flex h-10 items-center gap-2 rounded-b-xl border-t border-t-neutral-100 bg-neutral-50 px-4 text-xs font-medium text-muted-foreground dark:border-t-neutral-700 dark:bg-neutral-800">
          {highlighted && (
            <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
              <CommandMenuKbd>
                <CornerDownLeftIcon />
              </CommandMenuKbd>
              Go to Page
            </div>
          )}
          {copyPayload && (
            <>
              <Separator orientation="vertical" className="h-4!" />
              <div className="flex min-w-0 items-center gap-1">
                <CommandMenuKbd>⌘</CommandMenuKbd>
                <CommandMenuKbd>C</CommandMenuKbd>
                <span className="truncate" title={copyPayload}>
                  {copyPayload}
                </span>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

function CommandMenuItem({
  children,
  className,
  ...props
}: React.ComponentProps<typeof CommandItem>) {
  return (
    <CommandItem
      className={cn(
        "h-9 rounded-md border border-transparent px-3! font-medium data-highlighted:border-input data-highlighted:bg-input/50",
        className
      )}
      {...props}
    >
      {children}
    </CommandItem>
  )
}

function CommandMenuKbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      className={cn(
        "pointer-events-none flex h-5 items-center justify-center gap-1 rounded border bg-background px-1 font-sans text-[0.7rem] font-medium text-muted-foreground select-none [&_svg:not([class*='size-'])]:size-3",
        className
      )}
      {...props}
    />
  )
}

type Query = Awaited<ReturnType<typeof useDocsSearch>>["query"]

function SearchResults({
  setOpen,
  query,
  search,
}: {
  setOpen: (open: boolean) => void
  query: Query
  search: string
}) {
  const router = useRouter()

  const uniqueResults = React.useMemo(() => {
    if (!query.data || !Array.isArray(query.data)) {
      return []
    }

    return query.data.filter(
      (item, index, self) =>
        !(
          item.type === "text" && item.content.trim().split(/\s+/).length <= 1
        ) && index === self.findIndex((t) => t.content === item.content)
    )
  }, [query.data])

  if (!search.trim()) {
    return null
  }

  if (!query.data || query.data === "empty") {
    return null
  }

  if (query.data && uniqueResults.length === 0) {
    return null
  }

  return (
    <CommandGroup
      className="px-0! **:[[cmdk-group-heading]]:scroll-mt-16 **:[[cmdk-group-heading]]:p-3! **:[[cmdk-group-heading]]:pb-1!"
      heading="Search Results"
    >
      {uniqueResults.map((item) => {
        const parts = item.content.split(/<mark>([\s\S]*?)<\/mark>/g)
        const label = parts.join("")
        return (
          <CommandItem
            key={item.id}
            data-type={item.type}
            onSelect={() => {
              router.push(item.url)
              setOpen(false)
            }}
            className="h-9 rounded-md border border-transparent px-3! font-normal data-highlighted:border-input data-highlighted:bg-input/50"
            keywords={[label]}
            value={`${label} ${item.type}`}
          >
            <div className="line-clamp-1 text-sm">
              {parts.map((part, index) =>
                index % 2 ? (
                  <mark
                    key={index}
                    className="bg-transparent font-semibold text-inherit"
                  >
                    {part}
                  </mark>
                ) : (
                  part
                )
              )}
            </div>
          </CommandItem>
        )
      })}
    </CommandGroup>
  )
}
