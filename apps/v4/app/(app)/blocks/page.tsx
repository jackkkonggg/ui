import Link from "next/link"

import { pageMetadata } from "@/lib/metadata"
import { BlockDisplay } from "@/components/block-display"
import { getActiveStyle } from "@/registry/_legacy-styles"
import { Button } from "@/styles/ui-sdk-vega/ui/button"

export const dynamic = "force-static"
export const revalidate = false

export const metadata = pageMetadata({
  path: "/blocks",
  title: "Blocks",
  description:
    "Preview Vega layouts, inspect their source, and install a complete page from the registry.",
})

const FEATURED_BLOCKS = [
  "settings-01",
  "dashboard-01",
  "sidebar-07",
  "sidebar-03",
  "login-03",
  "login-04",
]

export default async function BlocksPage() {
  const activeStyle = await getActiveStyle()

  return (
    <div className="flex flex-col gap-12 md:gap-24">
      {FEATURED_BLOCKS.map((name) => (
        <BlockDisplay name={name} key={name} styleName={activeStyle.name} />
      ))}
      <div className="container-wrapper">
        <div className="container flex justify-center py-6">
          <Button render={<Link href="/blocks/sidebar" />} variant="outline">
            Browse more blocks
          </Button>
        </div>
      </div>
    </div>
  )
}
