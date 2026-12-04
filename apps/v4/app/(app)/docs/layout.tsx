import { navigationGroups } from "@/components/docs-navigation"
import { DocsSidebar } from "@/components/docs-sidebar"

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="container-wrapper docs-layout">
      <DocsSidebar groups={navigationGroups} />
      <div id="docs-content" className="docs-layout-content" tabIndex={-1}>{children}</div>
    </div>
  )
}
