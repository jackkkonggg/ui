import Link from "next/link"

import { ExamplesNav } from "@/components/examples-nav"

export default function ExamplesLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="container-wrapper flex-1">
      <div className="container py-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/blocks"
            className="text-sm font-medium underline underline-offset-4"
          >
            All blocks
          </Link>
          <ExamplesNav />
        </div>
        <div className="overflow-hidden rounded-lg border bg-background theme-container">
          {children}
        </div>
      </div>
    </div>
  )
}
