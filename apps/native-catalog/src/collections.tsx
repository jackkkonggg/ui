import React from "react"

import { Editorial } from "./editorial"
import { BlockGalleryPage } from "./galleries"
import { AccountExample } from "./galleries/account-example"
import { Dashboard } from "./galleries/dashboard"
import { Tasks } from "./galleries/tasks"
import { Playground } from "./playground"

export { Branding, Colors } from "./foundations"

export function Example({ slug }: { slug: string }) {
  if (slug === "dashboard") return <Dashboard example />
  if (slug === "authentication") return <AccountExample />
  if (slug === "tasks") return <Tasks />
  if (slug === "playground") return <Playground />
  if (slug === "editorial") return <Editorial />
  return slug === "settings" ? (
    <BlockGalleryPage slug="settings-01" example />
  ) : null
}
