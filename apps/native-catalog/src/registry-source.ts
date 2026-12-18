import syntax from "./galleries/gallery-syntax.json"
import { gallerySources } from "./galleries/registry.generated"

type RegistryItem = {
  files: { path: string; target?: string; content: string }[]
  dependencies?: string[]
  registryDependencies?: string[]
  meta?: { iframeHeight?: string }
}

export function registryItem(slug: string) {
  const key = slug as keyof typeof gallerySources
  const item: RegistryItem = gallerySources[key]()
  const runs = syntax.runs[key]
  if (runs.length !== item.files.length)
    throw new Error("Stale syntax for " + slug)
  return {
    ...item,
    files: item.files.map(({ path, target, content }, index) => ({
      path,
      target,
      code: content,
      runs: runs[index],
      palette: syntax.palette,
    })),
  }
}
