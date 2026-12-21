import { Separator } from "@/registry/bases/ui-sdk/ui/separator"
import { SidebarTrigger } from "@/registry/bases/ui-sdk/ui/sidebar"

export function SiteHeader() {
  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b duration-(--vega-motion-ui) ease-(--vega-motion-ease) group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height) motion-safe:transition-[width,height]">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mx-2 h-4 data-vertical:self-auto"
        />
        <h1 className="text-base font-medium">Documents</h1>
      </div>
    </header>
  )
}
