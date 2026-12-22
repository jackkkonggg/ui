import "server-only"
import { lazy, type ComponentType } from "react"

import { loaders } from "./ui-sdk-vega"
const components = new Map<string, ReturnType<typeof lazy>>()
export function getComponent(styleName: string, name: string) {
  const load = loaders[name]
  if (styleName !== "ui-sdk-vega" || !load) return
  if (!components.has(name)) {
    components.set(
      name,
      lazy(async () => {
        const mod = await load()
        const component =
          mod.default ??
          Object.values(mod).find(
            (value) =>
              typeof value === "function" ||
              (value && typeof value === "object" && "$$typeof" in value)
          )
        if (!component) throw new Error(`Missing preview export for ${name}`)
        return { default: component as ComponentType }
      })
    )
  }
  return components.get(name)
}
