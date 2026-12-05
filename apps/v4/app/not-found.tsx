import Link from "next/link"

import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/styles/ui-sdk-vega/ui/button"
import { Empty, EmptyHeader, EmptyTitle } from "@/styles/ui-sdk-vega/ui/empty"

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main className="flex flex-1">
        <Empty>
          <EmptyHeader>
            <EmptyTitle>
              <h1>Page not found</h1>
            </EmptyTitle>
          </EmptyHeader>
          <Button render={<Link href="/docs" />}>Back to docs</Button>
        </Empty>
      </main>
      <SiteFooter />
    </div>
  )
}
