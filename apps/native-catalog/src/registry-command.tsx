import { createContext, useContext, useState, type ReactNode } from "react"
import {
  Tabs,
  TabsList,
  TabsTrigger,
  Text,
  usePalette,
} from "@jackkkonggg/vega-native"
import { radii } from "@jackkkonggg/vega-tokens"
import { ScrollView, View } from "react-native"

import { CopyButton } from "./article-code"
import { Glyph } from "./galleries/glyph"
import { manualSetup } from "./manual-install"
import { installFor, launchers, type Manager } from "./reference-model"
import { SourcePanel } from "./source-panel"

const ManagerContext = createContext<{
  manager: Manager
  choose: (manager: Manager) => void
}>({ manager: "pnpm", choose: () => {} })
export function PackageManager({ children }: { children: ReactNode }) {
  const [manager, choose] = useState<Manager>("pnpm")
  return (
    <ManagerContext.Provider value={{ manager, choose }}>
      {children}
    </ManagerContext.Provider>
  )
}
export function useManager() {
  return useContext(ManagerContext).manager
}

export function RegistryCommand({ slug }: { slug: string }) {
  const p = usePalette()
  const { manager, choose } = useContext(ManagerContext)
  const command = installFor(slug, manager)
  if (!command) return null
  return (
    <View
      style={{
        borderRadius: radii.lg,
        borderWidth: 1,
        borderColor: p.border,
        backgroundColor: p.card,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          paddingHorizontal: 12,
          paddingVertical: 4,
          borderBottomWidth: 1,
          borderColor: p.border,
        }}
      >
        <View
          style={{
            backgroundColor: p.foreground,
            opacity: 0.7,
            padding: 2,
            borderRadius: 1,
          }}
        >
          <Glyph name="Terminal" size={12} color={p.card} />
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ flex: 1 }}
        >
          <Tabs
            value={manager}
            onValueChange={(value) => choose(value as Manager)}
          >
            <TabsList testID="package-manager" aria-label="Web package manager">
              {Object.keys(launchers).map((name) => (
                <TabsTrigger key={name} value={name} aria-label={name}>
                  {name}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </ScrollView>
        <CopyButton text={command} name="installation" />
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 14 }}
      >
        <Text
          selectable
          testID="code-installation"
          type="metadata"
          style={{ fontSize: 14, lineHeight: 16 }}
        >
          {command}
        </Text>
      </ScrollView>
    </View>
  )
}

export function ManualInstall({ slug }: { slug: string }) {
  const { dependencies, prerequisites, files } = manualSetup(slug, useManager())
  return (
    <>
      {dependencies ? (
        <>
          <Text type="body-sm">Install the web dependencies.</Text>
          <Text selectable type="metadata">
            {dependencies}
          </Text>
        </>
      ) : null}
      {!!prerequisites && (
        <>
          <Text type="body-sm">Add the required registry items.</Text>
          <Text selectable type="metadata">
            {prerequisites}
          </Text>
        </>
      )}
      <Text type="body-sm">
        Copy the component source into your web project and update the import
        paths.
      </Text>
      <SourcePanel files={files} name="manual-install" />
    </>
  )
}
