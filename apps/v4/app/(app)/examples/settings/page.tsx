import { pageMetadata } from "@/lib/metadata"
import ProviderSettingsPage from "@/styles/ui-sdk-vega/blocks/settings-01/page"

export const metadata = pageMetadata({
  path: "/examples/settings",
  title: "Provider settings",
  description:
    "A Vega settings form with a provider name, playback language, and save confirmation.",
})

export default ProviderSettingsPage
