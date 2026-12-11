import { Text } from "@jackkkonggg/vega-native"
import { ProviderSettingsForm } from "@jackkkonggg/vega-native/provider-settings"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { View } from "react-native"

import { Authentication } from "./authentication"
import { Dashboard } from "./dashboard"
import { blocks } from "./registry.generated"
import { SidebarBlock } from "./sidebar-block"

export function BlockGalleryPage({
  slug,
  example = false,
}: {
  slug: string
  example?: boolean
}) {
  const entry = blocks.find((b) => b.slug === slug)
  if (!entry) return <Text>Block unavailable</Text>
  switch (entry.group) {
    case "Settings":
      return (
        <View style={{ width: "100%", alignItems: "center", padding: 16 }}>
          <View style={{ width: "100%", maxWidth: 512 }}>
            <ProviderSettingsForm
              headingTestID={example ? "page-title" : undefined}
              storage={AsyncStorage}
              storageKey="vega.catalog.provider-settings.v1"
            />
          </View>
        </View>
      )
    case "Login":
    case "Signup":
      return <Authentication key={slug} slug={slug} />
    case "Dashboard":
      return <Dashboard />
    case "Sidebar":
      return <SidebarBlock key={slug} slug={slug} />
  }
}
