import { PlusCircleIcon as IconCirclePlusFilled } from "@phosphor-icons/react/ssr"

import { Button } from "@/styles/ui-sdk-vega/ui/button"
import { SidebarTrigger } from "@/styles/ui-sdk-vega/ui/sidebar"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 flex h-(--header-height) shrink-0 items-center gap-2 border-b bg-background/90 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="md:hidden" />
        <h1 className="text-base font-medium">Documents</h1>
        <div className="ml-auto flex items-center gap-2">
          <Button size="sm" className="hidden h-7 sm:flex">
            <IconCirclePlusFilled />
            <span>Quick Create</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
