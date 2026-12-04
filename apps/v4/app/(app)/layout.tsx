import { navigationGroups, primaryLinks } from "@/components/docs-navigation"
import { SiteHeader } from "@/components/site-header"

import "@/components/docs-shell.css"

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-slot="layout" className="docs-site">
      <SiteHeader groups={navigationGroups} primary={primaryLinks} />
      <main id="main-content" tabIndex={-1} className="docs-main">{children}</main>
    </div>
  )
}
