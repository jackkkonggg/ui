import { referenceFor, addCommand, type Manager } from "./reference-model"
import { registryItem } from "./registry-source"

export function manualSetup(slug: string, manager: Manager) {
  const reference = referenceFor(slug)
  const names = reference.items ?? []
  const items = names.map(registryItem)
  const files = items.flatMap((item) => item.files)
  const packages = new Map<string, string>()
  for (const spec of [
    ...(reference.dependencies?.split(/\s+/) ?? []),
    ...items.flatMap((item) => item.dependencies ?? []),
  ]) {
    packages.set(spec.replace(/(.+)@[^@]+$/, "$1"), spec)
  }
  const registry = new Set(
    items.flatMap((item) => item.registryDependencies ?? [])
  )
  for (const name of names) registry.delete("@vega/" + name)
  return {
    files,
    dependencies: packages.size
      ? [
          manager,
          manager === "npm" ? "install" : "add",
          ...packages.values(),
        ].join(" ")
      : "",
    prerequisites: registry.size ? addCommand(manager, registry) : "",
  }
}
