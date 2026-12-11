import React from "react"
import { OverlayHost, Text } from "@jackkkonggg/vega-native"
import { ProviderSettingsForm } from "@jackkkonggg/vega-native/provider-settings"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { AppRegistry, SafeAreaView } from "react-native"

let rejectFirst = true
/** @type {import("@jackkkonggg/vega-native/provider-settings").SettingsStorage} */
const storage = {
  getItem: (key) => AsyncStorage.getItem(key),
  setItem: (key, value) => {
    if (rejectFirst) {
      rejectFirst = false
      return Promise.reject(new Error("Consumer test write failure"))
    }
    return AsyncStorage.setItem(key, value)
  },
}
function Consumer() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <OverlayHost>
        <Text type="panel-title">Packed Vega consumer</Text>
        <ProviderSettingsForm
          storage={storage}
          storageKey="vega.consumer.settings"
        />
      </OverlayHost>
    </SafeAreaView>
  )
}
AppRegistry.registerComponent("VegaNativeCatalog", () => Consumer)
