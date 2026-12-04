import type { Metadata, Viewport } from "next"

import { DOCS_SIDEBAR_SCROLL_RESTORE_SCRIPT } from "@/lib/docs-sidebar-scroll"
import { RadiusProvider } from "@/vega/ui/radius-preference"

import "./globals.css"

export const metadata: Metadata = {
  title: { default: "Vega UI", template: "%s · Vega UI" },
  description: "Vega’s React components, examples and installation guides.",
}

export const viewport: Viewport = { themeColor: "#101012", colorScheme: "dark" }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <script dangerouslySetInnerHTML={{ __html: DOCS_SIDEBAR_SCROLL_RESTORE_SCRIPT }} />
      </head>
      <body>
        <RadiusProvider>{children}</RadiusProvider>
      </body>
    </html>
  )
}
