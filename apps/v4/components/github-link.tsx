import Link from "next/link"

import { siteConfig } from "@/lib/config"
import { Icons } from "@/components/icons"
import { Button } from "@/styles/ui-sdk-vega/ui/button"

export function GitHubLink() {
  return (
    <Button
      render={
        <Link href={siteConfig.links.github} target="_blank" rel="noreferrer" />
      }
      size="sm"
      variant="ghost"
      className="h-8 shadow-none"
    >
      <Icons.gitHub />
      <span className="sr-only">Vega on GitHub</span>
    </Button>
  )
}
