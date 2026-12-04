import {
  AppWindowIcon,
  FileCodeIcon as CodeIcon,
} from "@phosphor-icons/react/dist/ssr"

import { Tabs, TabsList, TabsTrigger } from "@/styles/ui-sdk-vega/ui/tabs"

export function TabsIcons() {
  return (
    <Tabs defaultValue="preview">
      <TabsList>
        <TabsTrigger value="preview">
          <AppWindowIcon />
          Preview
        </TabsTrigger>
        <TabsTrigger value="code">
          <CodeIcon />
          Code
        </TabsTrigger>
      </TabsList>
    </Tabs>
  )
}
