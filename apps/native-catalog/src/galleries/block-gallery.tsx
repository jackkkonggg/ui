import { useState } from "react"
import { Text } from "@jackkkonggg/vega-native"
import { ProviderSettingsForm } from "@jackkkonggg/vega-native/provider-settings"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { Platform, View } from "react-native"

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
  const [wide, setWide] = useState(false)
  const entry = blocks.find((b) => b.slug === slug)
  if (!entry) return <Text>Block unavailable</Text>
  switch (entry.group) {
    case "Settings":
      return (
        <View
          onLayout={(e) => setWide(e.nativeEvent.layout.width >= 640)}
          style={{
            width: "100%",
            alignItems: "center",
            padding: Platform.OS === "macos" && wide ? 32 : 16,
          }}
        >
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
